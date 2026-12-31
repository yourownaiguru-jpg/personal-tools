// Named poses for a RIGHT-handed player. Directions are in the body frame: x = right, y = up, z = BACK (player faces -z).
// Each pose only lists what differs from BASE_POSE (standing, racket held low in front).
// lean: + bends forward   twist: + turns the chest to the player's left   tilt: + leans to the player's right
// hp: + looks up   lift: metres off the floor (jumps)   rfy/lfy: foot turn (+ = toes to the left)
// lh: > 0 puts the left hand on the racket, that many metres up from the right hand (0.09 two-handed, 0.2 throat)
// rr = racket axis (hand to head), rn = racket face normal.

const wide = { rth: [0.38, -0.8, -0.28], rsh: [0.04, -0.95, 0.3], lth: [-0.38, -0.8, -0.28], lsh: [-0.04, -0.95, 0.3] };
// side-on stance for a right-hander: left foot toward the net, right foot back
const sideOn = { rth: [0.34, -0.88, 0.3], rsh: [0.05, -0.97, 0.22], lth: [-0.3, -0.88, -0.36], lsh: [-0.04, -0.97, 0.2] };
// weight forward on the front (left) foot
const stepIn = { rth: [0.26, -0.96, 0.12], rsh: [0.05, -0.95, 0.35], lth: [-0.18, -0.78, -0.6], lsh: [-0.02, -0.98, 0.2] };

export const POSES = {
  stand: {},

  // standing tall, racket relaxed
  relaxed: { lu: [-0.1, -1, 0.05], lf: [-0.05, -1, -0.15], ru: [0.15, -1, 0.05], rf: [0.05, -0.8, -0.6], rr: [0, -0.3, -1], rn: [1, 0, 0] },

  // READY: wide base, knees soft, weight on the balls of the feet, racket head up in front, left hand on the throat
  ready: {
    lean: 12, ...wide, lh: 0.2,
    ru: [0.5, -0.65, -0.55], rf: [-0.15, -0.1, -1], rr: [-0.05, 0.75, -0.65], rn: [-1, 0, 0],
    lu: [-0.6, -0.65, -0.45], lf: [-0.35, 0.05, -0.95],
  },
  // the small hop just before the opponent hits
  split: {
    lean: 12, lift: 0.08, lh: 0.2,
    rth: [0.34, -0.85, -0.3], rsh: [0.1, -0.9, 0.38], lth: [-0.34, -0.85, -0.3], lsh: [-0.1, -0.9, 0.38],
    ru: [0.5, -0.65, -0.55], rf: [-0.15, -0.1, -1], rr: [-0.05, 0.75, -0.65], rn: [-1, 0, 0],
  },

  // GRIP: racket held up so the face and the V of the hand can be seen
  gripShow: {
    lean: 0, lh: 0,
    ru: [0.3, -0.45, -0.85], rf: [0.05, 0.5, -0.85], rr: [0.02, 1, -0.05], rn: [1, 0, 0],
    lu: [-0.3, -0.5, -0.8], lf: [0.2, 0.4, -0.9],
  },
  // racket flat like a frying pan, ball on top (bounce practice)
  panFlat: {
    lean: 6,
    ru: [0.35, -0.6, -0.7], rf: [0.1, -0.15, -1], rr: [0, 0.08, -1], rn: [0, 1, 0],
    lu: [-0.6, -0.7, -0.2], lf: [-0.3, -0.7, -0.6],
  },
  // racket tapping the ground / ball down
  panDown: {
    lean: 10,
    ru: [0.35, -0.7, -0.6], rf: [0.1, -0.5, -0.85], rr: [0, 0.0, -1], rn: [0, 1, 0],
    lu: [-0.6, -0.7, -0.2], lf: [-0.3, -0.7, -0.6],
  },

  // ---------------------------------------------------------------- FOREHAND
  // unit turn: shoulders turned right, racket back, left hand still on the throat then pointing at the ball
  fhTurn: {
    lean: 10, twist: -55, ...sideOn, lh: 0.14,
    ru: [0.7, -0.45, 0.1], rf: [0.25, -0.2, 0.9], rr: [0.0, 0.8, 0.6], rn: [-0.5, 0, -0.9],
    lu: [-0.5, -0.5, -0.6],
  },
  // racket dropped low behind, ready to swing up and through
  fhBack: {
    lean: 14, twist: -58, tilt: 4, ...sideOn,
    ru: [0.75, -0.55, 0.2], rf: [0.3, -0.5, 0.8], rr: [0.0, 0.35, 0.95], rn: [-0.4, 0.8, -0.2],
    lu: [-0.35, -0.2, -0.95], lf: [-0.2, 0.05, -1],
  },
  // contact: out in front of the front hip, arm long, racket face looking at the net, eyes on the ball
  fhContact: {
    lean: 12, twist: 10, ...stepIn, hp: -4,
    ru: [0.6, -0.35, -0.72], rf: [0.35, -0.12, -0.93], rr: [0.35, 0.18, -0.92], rn: [0.1, -0.1, -1],
    lu: [-0.85, -0.2, 0.35], lf: [-0.95, 0.1, 0.3],
  },
  // finish: racket over the left shoulder, chest facing the net, weight on the front foot
  fhFollow: {
    lean: 5, twist: 55, ...stepIn, lift: 0.0,
    ru: [-0.1, 0.2, -0.95], rf: [-0.55, 0.15, -0.75], rr: [-0.55, 0.5, 0.65], rn: [0.2, 0.2, -1],
    lu: [-0.75, -0.3, 0.2], lf: [-0.4, -0.3, -0.5],
  },
  // swing down low (for low balls): knees well bent
  fhLow: {
    lean: 24, twist: 6, rth: [0.34, -0.5, -0.65], rsh: [0.05, -0.55, 0.78], lth: [-0.25, -0.88, 0.3], lsh: [-0.02, -0.95, 0.3],
    ru: [0.45, -0.7, -0.55], rf: [0.2, -0.45, -0.88], rr: [0.3, -0.1, -0.95], rn: [0, 1, 0],
    lu: [-0.85, -0.3, 0.3], lf: [-0.9, 0, 0.3],
  },

  // ---------------------------------------------------------------- BACKHAND
  // two-handed: shoulders turned left, racket back at the left hip, both hands on the handle
  bhTurn: {
    lean: 10, twist: 55, ...wide, lh: 0.1,
    ru: [-0.15, -0.5, -0.8], rf: [-0.7, -0.15, -0.55], rr: [-0.7, 0.4, 0.55], rn: [0, 0.4, -0.9],
    lu: [-0.3, -0.5, -0.8],
  },
  bhContact: {
    lean: 12, twist: -8, tilt: -2, ...stepIn, rth: [0.18, -0.8, -0.58], rsh: [0.03, -0.98, 0.2], lth: [-0.25, -0.95, 0.15], lsh: [-0.02, -0.97, 0.25], lh: 0.1,
    ru: [0.3, -0.3, -0.9], rf: [0.3, -0.08, -0.95], rr: [0.3, 0.1, -0.95], rn: [0, -0.1, -1],
    lu: [-0.1, -0.4, -0.9],
  },
  bhFollow: {
    lean: 4, twist: -45, ...stepIn, rth: [0.18, -0.8, -0.58], rsh: [0.03, -0.98, 0.2], lth: [-0.25, -0.95, 0.15], lsh: [-0.02, -0.97, 0.25], lh: 0.1,
    ru: [0.5, 0.15, -0.85], rf: [0.4, 0.55, -0.7], rr: [0.6, 0.7, 0.3], rn: [0, 0.2, -1],
    lu: [-0.2, 0.0, -0.9],
  },
  // one-handed: left arm stays back for balance
  bh1Turn: {
    lean: 10, twist: 60, ...wide, lh: 0.16,
    ru: [-0.1, -0.5, -0.85], rf: [-0.6, -0.1, -0.78], rr: [-0.6, 0.55, 0.45], rn: [0, 0.3, -0.95],
    lu: [-0.3, -0.5, -0.8],
  },
  bh1Contact: {
    lean: 14, twist: 18, ...stepIn, rth: [0.18, -0.8, -0.58], rsh: [0.03, -0.98, 0.2], lth: [-0.25, -0.95, 0.15], lsh: [-0.02, -0.97, 0.25],
    ru: [0.35, -0.25, -0.9], rf: [0.45, -0.1, -0.89], rr: [0.45, 0.1, -0.9], rn: [0, 0, -1],
    lu: [-0.85, 0.15, 0.5], lf: [-0.9, 0.2, 0.4],
  },

  // ---------------------------------------------------------------- SERVE
  // stance: side-on, racket pointing at the target, ball in the left hand out front
  serveSet: {
    lean: 4, twist: -30, ...sideOn, lh: 0,
    ru: [0.35, -0.7, -0.62], rf: [0.1, -0.15, -0.98], rr: [-0.1, 0.25, -0.97], rn: [1, 0, 0],
    lu: [-0.25, -0.55, -0.8], lf: [-0.1, -0.1, -1],
  },
  // toss: left arm rises straight, racket arm swings down and back
  serveToss: {
    lean: 0, twist: -35, hp: 22, ...sideOn,
    ru: [0.55, -0.8, 0.1], rf: [0.15, -0.7, 0.7], rr: [0.05, -0.2, 0.98], rn: [1, 0, 0],
    lu: [-0.2, 0.97, -0.2], lf: [-0.1, 1, -0.15],
  },
  // trophy: knees bent, toss arm pointing up at the ball, racket arm cocked with the head up
  serveTrophy: {
    lean: -6, twist: -40, tilt: 6, hp: 30,
    rth: [0.3, -0.78, 0.1], rsh: [0.05, -0.62, 0.78], lth: [-0.3, -0.8, -0.3], lsh: [-0.03, -0.85, 0.5],
    ru: [0.95, 0.1, 0.15], rf: [0.2, 0.95, 0.35], rr: [0.05, 0.7, 0.72], rn: [-1, 0, 0],
    lu: [-0.25, 0.95, -0.3], lf: [-0.2, 1, -0.2],
  },
  // racket drops behind the back ("scratch your back")
  serveDrop: {
    lean: -10, twist: -30, hp: 32, lift: 0.04,
    rth: [0.28, -0.88, 0.0], rsh: [0.05, -0.8, 0.6], lth: [-0.28, -0.88, -0.2], lsh: [-0.03, -0.9, 0.4],
    ru: [0.9, 0.35, 0.2], rf: [0.1, -0.35, 0.93], rr: [0.0, -0.75, 0.65], rn: [-1, 0, 0],
    lu: [-0.4, 0.45, -0.8], lf: [-0.3, 0.2, -0.95],
  },
  // contact: reach up, as high as you can, on your toes
  serveContact: {
    lean: 8, twist: 14, tilt: -4, hp: 32, lift: 0.14,
    rth: [0.2, -0.95, -0.2], rsh: [0.05, -0.98, 0.12], lth: [-0.2, -0.95, -0.2], lsh: [-0.03, -0.9, 0.4],
    ru: [0.12, 0.97, -0.2], rf: [0.08, 1, -0.12], rr: [0.05, 0.97, -0.25], rn: [0.1, 0.2, -1],
    lu: [-0.45, -0.5, -0.7], lf: [-0.3, 0.1, -0.95],
  },
  // finish: racket sweeps down across the body, landing on the front foot
  serveFollow: {
    lean: 26, twist: 38, hp: 0, ...stepIn,
    ru: [-0.2, -0.55, -0.8], rf: [-0.55, -0.6, -0.55], rr: [-0.75, -0.55, -0.35], rn: [0, 0.3, -1],
    lu: [-0.8, -0.3, 0.2], lf: [-0.5, -0.2, -0.8],
  },
  // throwing action (no racket needed): side-on, ball arm back, other arm points
  throwBack: {
    lean: -4, twist: -35, tilt: 5, hp: 20, ...sideOn,
    ru: [0.95, 0.2, 0.2], rf: [0.25, 0.9, 0.35], rr: [0.05, 0.7, 0.7], rn: [-1, 0, 0],
    lu: [-0.35, 0.45, -0.85], lf: [-0.2, 0.7, -0.7],
  },
  throwRelease: {
    lean: 12, twist: 10, hp: 20, ...stepIn,
    ru: [0.1, 0.97, -0.25], rf: [0.05, 1, -0.3], rr: [0, 0.9, -0.55], rn: [0, -0.5, -0.85],
    lu: [-0.45, -0.5, -0.65], lf: [-0.25, 0.1, -0.95],
  },

  // ---------------------------------------------------------------- OVERHEAD SMASH
  // side-on, racket up, left hand pointing at the ball
  smashPrep: {
    lean: -4, twist: -45, tilt: 4, hp: 32, ...sideOn, lh: 0,
    ru: [0.9, 0.35, 0.15], rf: [0.3, 0.9, 0.2], rr: [0.05, 0.8, 0.6], rn: [-1, 0, 0],
    lu: [-0.3, 0.7, -0.65], lf: [-0.2, 0.95, -0.45],
  },
  smashHit: {
    lean: 12, twist: 15, tilt: -3, hp: 30, lift: 0.22,
    rth: [0.25, -0.9, -0.25], rsh: [0.08, -0.9, 0.4], lth: [-0.2, -0.9, -0.3], lsh: [-0.04, -0.7, 0.7],
    ru: [0.1, 0.97, -0.25], rf: [0.05, 1, -0.2], rr: [0.0, 0.9, -0.45], rn: [0, -0.4, -0.9],
    lu: [-0.45, -0.5, -0.65], lf: [-0.25, 0.1, -0.95],
  },

  // ---------------------------------------------------------------- VOLLEY
  volleyReady: {
    lean: 14, ...wide, lh: 0.17,
    ru: [0.45, -0.5, -0.75], rf: [-0.1, 0.35, -0.92], rr: [-0.05, 0.95, -0.3], rn: [-1, 0, 0],
    lu: [-0.6, -0.6, -0.55],
  },
  volleyFH: {
    lean: 16, twist: 6, ...stepIn,
    ru: [0.55, -0.35, -0.75], rf: [0.2, 0.15, -0.97], rr: [0.15, 0.95, -0.25], rn: [-0.15, 0.1, -1],
    lu: [-0.8, -0.4, -0.35], lf: [-0.7, 0.1, -0.7],
  },
  volleyBH: {
    lean: 16, twist: 24, ...stepIn, rth: [0.18, -0.8, -0.58], rsh: [0.03, -0.98, 0.2], lth: [-0.25, -0.95, 0.15], lsh: [-0.02, -0.97, 0.25], lh: 0.2,
    ru: [-0.1, -0.45, -0.88], rf: [-0.4, 0.3, -0.87], rr: [-0.35, 0.93, -0.15], rn: [0.1, 0, -1],
    lu: [-0.5, -0.5, -0.7],
  },
  // half-volley / low volley: knees bent, racket face open
  volleyLow: {
    lean: 28, rth: [0.34, -0.55, -0.62], rsh: [0.05, -0.6, 0.76], lth: [-0.28, -0.88, 0.25], lsh: [-0.02, -0.95, 0.3], lh: 0.17,
    ru: [0.4, -0.6, -0.68], rf: [0.1, -0.3, -0.95], rr: [0.0, 0.55, -0.83], rn: [0, 0.8, -0.6],
  },

  // ---------------------------------------------------------------- SLICE
  sliceHigh: {
    lean: 8, twist: -45, ...sideOn, lh: 0.16,
    ru: [0.7, 0.2, 0.15], rf: [0.35, 0.55, 0.45], rr: [0.05, 0.9, 0.4], rn: [-0.6, 0.3, -0.7],
    lu: [-0.35, -0.2, -0.9],
  },
  sliceContact: {
    lean: 14, twist: 8, ...stepIn,
    ru: [0.5, -0.1, -0.85], rf: [0.3, -0.15, -0.94], rr: [0.3, 0.35, -0.89], rn: [0.1, 0.65, -0.75],
    lu: [-0.85, -0.2, 0.3], lf: [-0.9, 0.1, 0.3],
  },
  sliceFollow: {
    lean: 12, twist: 15, ...stepIn,
    ru: [0.4, -0.2, -0.9], rf: [0.2, -0.3, -0.93], rr: [0.15, -0.1, -0.99], rn: [0.2, 0.9, -0.2],
    lu: [-0.9, -0.1, 0.4], lf: [-0.9, 0.1, 0.3],
  },

  // ---------------------------------------------------------------- MOVEMENT
  // wide push-off step to the side, racket arm out to reach
  sideReach: {
    lean: 10, tilt: 6, lh: 0,
    rth: [0.8, -0.58, -0.1], rsh: [0.15, -0.95, 0.2], lth: [-0.25, -0.92, -0.2], lsh: [-0.05, -0.99, 0.1],
    ru: [0.85, -0.25, -0.45], rf: [0.55, -0.1, -0.83], rr: [0.5, 0.45, -0.75], rn: [-0.2, 0.1, -1],
    lu: [-0.8, -0.5, -0.2], lf: [-0.9, 0.2, -0.3],
  },
  // lunge forward (short ball), racket reaching low
  lungeFwd: {
    lean: 24,
    rth: [0.1, -0.35, -0.94], rsh: [0.0, -0.98, 0.25], lth: [-0.05, -0.92, 0.38], lsh: [0.0, -0.78, 0.62],
    ru: [0.4, -0.45, -0.8], rf: [0.2, -0.3, -0.93], rr: [0.15, 0.1, -0.98], rn: [0, 0.8, -0.5],
    lu: [-0.85, -0.3, 0.2], lf: [-0.9, -0.1, 0.4],
    rfy: 8, lfy: 20,
  },
  // sprint step
  runA: {
    lean: 14, lift: 0.04,
    rth: [0.08, -0.5, -0.86], rsh: [0.0, -0.4, 0.92], lth: [-0.05, -0.95, 0.3], lsh: [0, -0.95, 0.3],
    ru: [0.4, -0.5, -0.75], rf: [0.05, -0.1, -1], rr: [0.0, 0.3, -0.95], rn: [-1, 0, 0],
    lu: [-0.3, -0.5, 0.8], lf: [-0.1, -0.4, 0.9],
  },
  runB: {
    lean: 14, lift: 0.04,
    rth: [0.05, -0.95, 0.3], rsh: [0, -0.95, 0.3], lth: [-0.08, -0.5, -0.86], lsh: [0, -0.4, 0.92],
    ru: [0.3, -0.5, 0.8], rf: [0.1, -0.4, 0.9], rr: [0.0, 0.0, 1], rn: [-1, 0, 0],
    lu: [-0.4, -0.5, -0.75], lf: [-0.05, -0.1, -1],
  },
  // recovery shuffle: low, wide, facing the net
  shuffle: {
    lean: 14, lift: 0.02, lh: 0.2,
    rth: [0.45, -0.78, -0.2], rsh: [0.05, -0.95, 0.3], lth: [-0.45, -0.78, -0.2], lsh: [-0.05, -0.95, 0.3],
    ru: [0.5, -0.65, -0.55], rf: [-0.15, -0.1, -1], rr: [-0.05, 0.75, -0.65], rn: [-1, 0, 0],
  },

  // ---------------------------------------------------------------- WARM-UP and fun
  highKnee: {
    lean: -2, lift: 0.02,
    rth: [0.05, -0.15, -0.99], rsh: [0.0, -0.99, 0.05], lth: [-0.05, -0.99, 0.02], lsh: [0, -1, 0.02],
    ru: [0.3, -0.5, 0.8], rf: [0.05, 0.1, -1], rr: [0, 1, -0.3], rn: [-1, 0, 0],
    lu: [-0.3, -0.5, -0.8], lf: [-0.05, 0.2, -1],
  },
  highKneeL: {
    lean: -2, lift: 0.02,
    rth: [0.05, -0.99, 0.02], rsh: [0.0, -1, 0.02], lth: [-0.05, -0.15, -0.99], lsh: [0, -0.99, 0.05],
    ru: [0.3, -0.5, -0.8], rf: [0.05, 0.1, -1], rr: [0, 1, -0.3], rn: [-1, 0, 0],
    lu: [-0.3, -0.5, 0.8], lf: [-0.05, 0.2, -1],
  },
  jackOpen: {
    lift: 0.12,
    rth: [0.45, -0.89, 0], rsh: [0.1, -1, 0], lth: [-0.45, -0.89, 0], lsh: [-0.1, -1, 0],
    ru: [0.7, 0.7, 0], rf: [0.5, 0.85, 0], rr: [0.3, 1, 0], rn: [0, 0, -1],
    lu: [-0.7, 0.7, 0], lf: [-0.5, 0.85, 0],
  },
  armCircle: {
    ru: [0.2, 0.15, -1], rf: [0.2, 0.15, -1], rr: [0, 0.2, -1], rn: [0, 1, 0],
    lu: [-1, 0.1, 0], lf: [-1, 0.1, 0],
  },
  armsUp: {
    ru: [0.2, 1, 0], rf: [0.1, 1, 0], rr: [0, 1, 0], rn: [0, 0, -1],
    lu: [-0.2, 1, 0], lf: [-0.1, 1, 0],
  },
  armsSide: {
    ru: [1, 0.05, 0], rf: [1, 0.05, 0], rr: [1, 0.3, 0], rn: [0, 0, -1],
    lu: [-1, 0.05, 0], lf: [-1, 0.05, 0],
  },
  lungeWalk: {
    lean: 2,
    rth: [0.08, -0.45, -0.89], rsh: [0, -0.97, 0.25], lth: [-0.05, -0.85, 0.5], lsh: [0, -0.35, 0.94],
    ru: [0.2, 0.9, 0.0], rf: [0.1, 1, 0], rr: [0, 1, 0], rn: [0, 0, -1],
    lu: [-0.2, 0.9, 0], lf: [-0.1, 1, 0],
  },
  twistStretch: {
    twist: 40, rth: [0.3, -0.95, 0], rsh: [0.05, -1, 0], lth: [-0.3, -0.95, 0], lsh: [-0.05, -1, 0],
    ru: [1, 0.05, 0], rf: [1, 0.05, 0.1], rr: [1, 0.4, 0], rn: [0, 0, -1],
    lu: [-1, 0.05, 0], lf: [-1, 0.05, 0],
  },
  quadStretch: {
    rth: [0.05, -1, 0], rsh: [0, -1, 0],
    lth: [-0.05, -0.95, 0.1], lsh: [-0.05, 0.2, 0.98],
    ru: [0.35, -0.8, 0], rf: [0.1, -0.2, -0.9], rr: [0.0, 0.2, -1], rn: [0, 1, 0],
    lu: [-0.3, -0.8, 0.3], lf: [-0.05, -0.1, 0.99],
  },
  sitReach: {
    lean: 70,
    rth: [0.18, -0.97, 0], rsh: [0, -1, 0], lth: [-0.18, -0.97, 0], lsh: [0, -1, 0],
    ru: [0.15, -0.9, -0.4], rf: [0.05, -1, -0.1], rr: [0, -0.5, -1], rn: [1, 0, 0],
    lu: [-0.15, -0.9, -0.4], lf: [-0.05, -1, -0.1],
  },
  // parent feeding by hand: ball held out in front, ready to toss underarm
  feed: {
    lean: 6,
    ru: [0.25, -0.85, -0.45], rf: [0.1, -0.1, -1], rr: [0, 0.9, -0.5], rn: [0, 0, -1],
    lu: [-0.2, -0.6, -0.7], lf: [-0.05, 0.4, -0.9],
  },
  // underarm toss released
  feedToss: {
    lean: 10, ...stepIn,
    ru: [0.2, -0.45, -0.88], rf: [0.1, 0.1, -1], rr: [0, 0.9, -0.5], rn: [0, 0, -1],
    lu: [-0.6, -0.7, 0.2], lf: [-0.3, -0.8, -0.3],
  },
  // catching with two hands low (dropped balls)
  catchLow: {
    lean: 24, rth: [0.3, -0.7, -0.4], rsh: [0.05, -0.8, 0.5], lth: [-0.3, -0.7, -0.4], lsh: [-0.05, -0.8, 0.5],
    ru: [0.3, -0.6, -0.75], rf: [0.1, -0.7, -0.7], rr: [0, -0.5, -0.85], rn: [1, 0, 0],
    lu: [-0.3, -0.6, -0.75], lf: [-0.1, -0.7, -0.7],
  },
  handshake: {
    ru: [0.25, -0.5, -0.82], rf: [0.1, -0.1, -1], rr: [0, 0.9, -0.5], rn: [0, 0, -1],
    lu: [-0.1, -1, 0.05], lf: [-0.05, -1, -0.15],
  },
  celebrate: {
    lift: 0.1,
    rth: [0.2, -0.95, 0], rsh: [0.05, -1, 0], lth: [-0.2, -0.95, 0], lsh: [-0.05, -1, 0],
    ru: [0.4, 0.9, 0], rf: [0.2, 1, 0], rr: [0.1, 1, 0], rn: [0, 0, -1],
    lu: [-0.4, 0.9, 0], lf: [-0.2, 1, 0],
  },
  point: {
    ru: [0.15, -0.9, -0.1], rf: [0.05, -0.8, -0.5], rr: [0, -0.3, -1], rn: [1, 0, 0],
    lu: [-0.5, -0.1, -0.85], lf: [-0.3, 0.05, -0.95],
  },
  handUp: { // calling "mine" or an "out" signal: hand up
    ru: [0.2, -0.5, -0.8], rf: [0.05, -0.3, -0.95], rr: [0, -0.4, -1], rn: [1, 0, 0],
    lu: [-0.6, 0.6, -0.4], lf: [-0.3, 1, -0.2],
  },
  hands: { // waiting, hands on hips
    ru: [0.7, -0.6, 0.1], rf: [-0.5, -0.7, -0.3], rr: [0, -0.4, -1], rn: [1, 0, 0],
    lu: [-0.7, -0.6, 0.1], lf: [0.5, -0.7, -0.3],
  },
};
