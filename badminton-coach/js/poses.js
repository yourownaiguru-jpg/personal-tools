// Named poses for a RIGHT-handed player. Directions are in the body frame: x = right, y = up, z = BACK (player faces -z).
// Each pose only lists what differs from BASE_POSE (standing, racket held low in front).
// lean: + bends forward   twist: + turns the chest to the player's left   tilt: + leans to the player's right
// hp: + looks up   lift: metres off the floor (jumps)   rfy/lfy: foot turn (+ = toes to the left)

const wide = { rth: [0.38, -0.8, -0.28], rsh: [0.04, -0.95, 0.3], lth: [-0.38, -0.8, -0.28], lsh: [-0.04, -0.95, 0.3] };

export const POSES = {
  stand: {},

  // standing tall, racket relaxed
  relaxed: { lu: [-0.1, -1, 0.05], lf: [-0.05, -1, -0.15], ru: [0.15, -1, 0.05], rf: [0.05, -0.8, -0.6], rr: [0, -0.2, -1], rn: 'grip' },

  // base / ready stance: knees soft, weight forward on the balls of the feet, racket up in front, head up
  ready: {
    lean: 12, ...wide,
    ru: [0.5, -0.7, -0.5], rf: [-0.1, 0.6, -0.9], rr: [-0.12, 0.9, -0.55], rn: 'grip',
    lu: [-0.6, -0.65, -0.45], lf: [-0.35, 0.05, -0.95],
  },

  // the small hop just before the opponent hits: both feet off the floor, ready to push in any direction
  split: {
    lean: 12,
    rth: [0.34, -0.85, -0.3], rsh: [0.1, -0.9, 0.38], lth: [-0.34, -0.85, -0.3], lsh: [-0.1, -0.9, 0.38],
    ru: [0.5, -0.7, -0.5], rf: [-0.1, 0.6, -0.9], rr: [-0.12, 0.9, -0.55], rn: 'grip',
    lu: [-0.6, -0.65, -0.45], lf: [-0.35, 0.05, -0.95],
  },

  // wide push-off step to the side (chasse), racket arm out to reach
  sideReach: {
    lean: 10, tilt: 6,
    rth: [0.57, -0.78, -0.27], rsh: [0.44, -0.85, 0.29], lth: [-0.31, -0.85, -0.44], lsh: [-0.08, -0.78, 0.63], // both feet on the floor, wide push-off step
    ru: [0.85, -0.2, -0.45], rf: [0.5, 0.2, -0.85], rr: [0.35, 0.9, -0.5], rn: 'grip',
    lu: [-0.8, -0.5, -0.2], lf: [-0.9, 0.2, -0.3],
  },

  // forward lunge to the net, right foot leading, racket arm stretched out
  lungeFwd: {
    lean: 24, twist: 0,
    rth: [0.1, -0.2, -0.97], rsh: [0.0, -0.99, 0.1], lth: [-0.16, -0.73, 0.67], lsh: [-0.04, -0.44, 0.9], // front knee bent about 90 degrees, right over the ankle; back leg long, both feet on the floor
    ru: [0.3, 0.15, -0.95], rf: [0.2, 0.25, -0.95], rr: [0.1, 0.95, -0.45], rn: 'grip',
    lu: [-0.85, -0.3, 0.2], lf: [-0.9, -0.1, 0.4],
    rfy: 8, lfy: 20,
  },
  // same lunge but racket low and forward (for a lift from the net)
  lungeLow: {
    lean: 28,
    rth: [0.1, -0.2, -0.97], rsh: [0.0, -0.99, 0.1], lth: [-0.16, -0.73, 0.67], lsh: [-0.04, -0.44, 0.9], // front knee bent about 90 degrees, right over the ankle; back leg long, both feet on the floor
    ru: [0.4, -0.6, -0.7], rf: [0.3, -0.5, -0.8], rr: [0.7, -0.1, -0.7], rn: 'grip',
    lu: [-0.85, -0.3, 0.2], lf: [-0.9, -0.1, 0.4], rfy: 8, lfy: 20,
  },
  // lift contact: lunge, racket arm out in front, racket head a little below the hand, face open to the sky
  liftHit: {
    lean: 26,
    rth: [0.1, -0.35, -0.94], rsh: [0.0, -0.98, 0.25], lth: [-0.05, -0.92, 0.38], lsh: [0.0, -0.78, 0.62],
    ru: [0.35, -0.1, -0.92], rf: [0.05, 0.0, -1], rr: [0.5, -0.35, -0.8], rn: [0, 0.85, -0.5],
    lu: [-0.85, -0.3, 0.2], lf: [-0.9, -0.1, 0.4], rfy: 8, lfy: 20,
  },
  // lunge, racket swung up to finish a lift
  lungeLift: {
    lean: 22,
    rth: [0.1, -0.28, -0.95], rsh: [0.0, -0.99, 0.1], lth: [-0.13, -0.7, 0.7], lsh: [-0.07, -0.55, 0.83],
    ru: [0.25, 0.1, -0.95], rf: [0.1, 0.8, -0.6], rr: [0, 1, -0.2], rn: 'grip',
    lu: [-0.85, -0.3, 0.2], lf: [-0.9, -0.1, 0.4], rfy: 8, lfy: 20,
  },

  // OVERHEAD STROKE. Side-on: hips and chest turned, weight on the back (right) foot, elbow at shoulder height, racket up, other arm pointing at the shuttle
  trophy: {
    lean: -5, twist: -24, tilt: 9, hp: 22, hy: 48,
    rth: [0.36, -0.8, -0.12], rsh: [0.1, -0.95, 0.28], lth: [-0.42, -0.86, -0.18], lsh: [-0.12, -0.96, 0.2],
    ru: [0.94, 0.1, 0.12], rf: [0.1, 0.96, 0.02], rr: [-0.3, 0.92, 0.22], rn: 'grip',
    lu: [-0.72, 0.5, -0.45], lf: [-0.55, 0.78, -0.3], rfy: -14, lfy: 12,
  },
  // on the way up: the elbow goes up and forward first while the racket head drops behind the back
  racketDrop: {
    lean: 2, twist: -6, tilt: 2, hp: 26, hy: 18,
    rth: [0.25, -0.9, -0.18], rsh: [0.1, -0.98, 0.1], lth: [-0.2, -0.9, 0.2], lsh: [-0.05, -0.85, 0.5],
    ru: [0.62, 0.7, -0.3], rf: [0.32, 0.25, 0.9], rr: [-0.12, -0.9, 0.38], rn: 'grip',
    lu: [-0.7, 0.1, -0.7], lf: [-0.35, 0.5, -0.8],
  },
  // contact: arm fully stretched above the head, a little in front, left arm tucking in
  overheadHit: {
    lean: 18, twist: 12, tilt: -4, hp: 28,
    rth: [0.25, -0.9, -0.18], rsh: [0.1, -0.98, 0.1], lth: [-0.2, -0.9, 0.3], lsh: [-0.05, -0.85, 0.5],
    ru: [0.1, 0.88, -0.46], rf: [0.05, 0.92, -0.38], rr: [0, 0.8, 0.6], rn: [0, 0.6, -0.8],
    lu: [-0.45, -0.5, -0.65], lf: [-0.25, 0.15, -0.95],
    rfy: -10, lfy: 15,
  },
  // follow-through: racket sweeps down across the body to the left hip, the back foot has swung through to the front
  overheadFollow: {
    lean: 20, twist: 30, tilt: -8, hp: 5, hy: -20,
    rth: [0.2, -0.8, -0.55], rsh: [0.03, -0.96, 0.26], lth: [-0.2, -0.88, 0.32], lsh: [-0.03, -0.8, 0.58],
    ru: [-0.15, -0.5, -0.85], rf: [-0.5, -0.6, -0.6], rr: [-0.75, -0.55, -0.35], rn: 'grip',
    lu: [-0.75, -0.55, 0.1], lf: [-0.5, -0.1, -0.85],
  },

  // SMASH: jump, arch back, then snap down
  smashJump: {
    lean: -14, twist: -26, tilt: 8, hp: 28, hy: 30,
    rth: [0.15, -0.9, -0.38], rsh: [0.05, -0.55, 0.8], lth: [-0.15, -0.95, 0.15], lsh: [-0.05, -0.55, 0.8],
    ru: [0.8, 0.5, 0.1], rf: [0.35, 0.5, 0.8], rr: [-0.1, -0.75, 0.66], rn: 'grip',
    lu: [-0.35, 0.5, -0.85], lf: [-0.2, 0.8, -0.55],
  },
  smashHit: {
    lean: 14, twist: 10, tilt: -2, hp: 22,
    rth: [0.15, -0.9, -0.4], rsh: [0.05, -0.8, 0.55], lth: [-0.15, -0.9, 0.25], lsh: [-0.05, -0.55, 0.8],
    ru: [0.1, 0.98, -0.3], rf: [0.05, 1, -0.3], rr: [0, 0.9, -0.55], rn: [0, -0.5, -0.85],
    lu: [-0.45, -0.5, -0.65], lf: [-0.25, 0.1, -0.95],
  },
  smashLand: {
    lean: 28, twist: 24, hp: -6,
    rth: [0.25, -0.75, -0.55], rsh: [0.05, -0.85, 0.5], lth: [-0.25, -0.85, -0.45], lsh: [-0.05, -0.8, 0.55],
    ru: [-0.1, -0.6, -0.8], rf: [-0.5, -0.6, -0.6], rr: [-0.7, -0.6, -0.3], rn: 'grip',
    lu: [-0.7, -0.5, -0.3], lf: [-0.4, 0, -0.9],
  },

  // NET: racket stretched high at the tape (kill / push)
  netKill: {
    lean: 18,
    rth: [0.1, -0.45, -0.89], rsh: [0.0, -0.98, 0.2], lth: [-0.1, -0.81, 0.58], lsh: [-0.04, -0.6, 0.8],
    ru: [0.15, 0.9, -0.4], rf: [0.1, 0.95, -0.3], rr: [0.0, 0.85, -0.5], rn: [0, -0.5, -0.85],
    lu: [-0.85, -0.3, 0.2], lf: [-0.9, -0.1, 0.4], rfy: 8, lfy: 20,
  },
  // net: racket held up and ready in front of the tape
  netReady: {
    lean: 14, ...wide,
    ru: [0.5, -0.2, -0.85], rf: [-0.05, 0.55, -0.85], rr: [0, 1, -0.2], rn: 'grip',
    lu: [-0.7, -0.6, -0.3], lf: [-0.5, 0.1, -0.9],
  },

  // BACKHAND: racket foot steps across, back to the net, elbow up and pointing at the shuttle, racket head low, thumb flat on the handle
  backhandReady: {
    lean: 8, twist: 22, hp: 16, hy: -42,
    rth: [0.12, -0.66, -0.74], rsh: [0.0, -0.98, 0.2], lth: [-0.14, -0.9, 0.38], lsh: [-0.05, -0.78, 0.62],
    ru: [0.42, 0.25, -0.87], rf: [-0.62, -0.5, -0.5], rr: [-0.7, -0.5, -0.5], rn: 'grip', gr: 1,
    lu: [-0.55, -0.8, 0.1], lf: [-0.35, -0.45, -0.8], rfy: -10, lfy: 10,
  },
  // the elbow has led the way up, the forearm and racket still hang back
  backhandLead: {
    lean: 4, twist: 10, hp: 24, hy: -46,
    rth: [0.1, -0.78, -0.6], rsh: [0.0, -0.98, 0.2], lth: [-0.12, -0.9, 0.4], lsh: [-0.05, -0.8, 0.6],
    ru: [0.68, 0.66, -0.34], rf: [-0.35, 0.45, -0.82], rr: [-0.85, 0.1, -0.5], rn: 'grip', gr: 1,
    lu: [-0.55, -0.8, 0.1], lf: [-0.35, -0.45, -0.8],
  },
  backhandHit: {
    lean: 0, twist: -2, tilt: 4, hp: 26, hy: -46,
    rth: [0.1, -0.85, -0.5], rsh: [0.0, -0.99, 0.12], lth: [-0.12, -0.92, 0.36], lsh: [-0.05, -0.82, 0.57],
    ru: [0.6, 0.76, -0.24], rf: [0.08, 0.9, -0.42], rr: [-0.2, 0.88, -0.44], rn: [-0.6, -0.5, -0.6], gr: 1,
    lu: [-0.6, -0.78, 0.15], lf: [-0.45, -0.6, -0.65], rfy: -10, lfy: 10,
  },

  // SERVE (forehand, low): left foot ahead, shuttle held out in the left hand, racket drawn back low
  serveSet: {
    lean: 10, twist: -25, ...wide,
    rth: [0.28, -0.85, 0.3], rsh: [0.05, -0.95, 0.25], lth: [-0.25, -0.85, -0.4], lsh: [-0.05, -0.95, 0.3],
    ru: [0.5, -0.75, 0.5], rf: [0.45, -0.75, 0.35], rr: [0.6, -0.3, 0.75], rn: 'grip',
    lu: [-0.25, -0.35, -0.9], lf: [-0.15, -0.2, -0.97],
  },
  serveHit: {
    lean: 12, twist: -5,
    rth: [0.28, -0.85, 0.3], rsh: [0.05, -0.95, 0.25], lth: [-0.25, -0.85, -0.4], lsh: [-0.05, -0.95, 0.3],
    ru: [0.38, -0.8, -0.42], rf: [0.05, -0.42, -0.9], rr: [0.62, -0.62, -0.5], rn: [0, 0.6, -0.8],
    lu: [-0.45, -0.7, -0.4], lf: [-0.4, -0.5, -0.75],
  },
  // a serve hit too high (a fault): the racket meets the shuttle above the waist
  serveHigh: {
    lean: 6, twist: -5,
    rth: [0.28, -0.85, 0.3], rsh: [0.05, -0.95, 0.25], lth: [-0.25, -0.85, -0.4], lsh: [-0.05, -0.95, 0.3],
    ru: [0.3, 0.1, -0.95], rf: [0.2, 0.3, -0.9], rr: [0.0, 0.9, -0.4], rn: [0, 0.4, -0.9],
    lu: [-0.45, -0.7, -0.4], lf: [-0.4, -0.5, -0.75],
  },
  serveFollow: {
    lean: 14,
    rth: [0.28, -0.85, 0.25], rsh: [0.05, -0.95, 0.25], lth: [-0.25, -0.85, -0.4], lsh: [-0.05, -0.95, 0.3],
    ru: [0.3, -0.6, -0.6], rf: [0.2, 0.2, -0.95], rr: [0.0, 0.9, -0.35], rn: 'grip',
    lu: [-0.5, -0.7, -0.4], lf: [-0.4, -0.3, -0.85],
  },

  // DEFENCE: wide low stance, racket out in front to block or lift
  block: {
    lean: 16, ...wide,
    ru: [0.4, -0.2, -0.9], rf: [0.15, 0.1, -1], rr: [0.05, 0.75, -0.65], rn: [0, 0.2, -1],
    lu: [-0.6, -0.6, -0.5], lf: [-0.35, 0.0, -1],
  },
  // flat drive: racket swung sideways at chest height
  drive: {
    lean: 10, twist: -20, ...wide,
    ru: [0.9, -0.3, -0.2], rf: [0.5, 0.0, -0.85], rr: [0.9, 0.25, -0.35], rn: [-0.2, 0.2, -1],
    lu: [-0.7, -0.5, -0.3], lf: [-0.5, 0.0, -0.8],
  },

  // WARM-UP moves
  highKnee: {
    lean: -2, lift: 0.02,
    rth: [0.05, -0.15, -0.99], rsh: [0.0, -0.99, 0.05], lth: [-0.05, -0.99, 0.02], lsh: [0, -1, 0.02],
    ru: [0.3, -0.5, 0.8], rf: [0.05, 0.1, -1], rr: [0, 1, -0.3], rn: 'grip',
    lu: [-0.3, -0.5, -0.8], lf: [-0.05, 0.2, -1],
  },
  highKneeL: {
    lean: -2, lift: 0.02,
    rth: [0.05, -0.99, 0.02], rsh: [0.0, -1, 0.02], lth: [-0.05, -0.15, -0.99], lsh: [0, -0.99, 0.05],
    ru: [0.3, -0.5, -0.8], rf: [0.05, 0.1, -1], rr: [0, 1, -0.3], rn: 'grip',
    lu: [-0.3, -0.5, 0.8], lf: [-0.05, 0.2, -1],
  },
  jackOpen: {
    lift: 0.12,
    rth: [0.45, -0.89, 0], rsh: [0.1, -1, 0], lth: [-0.45, -0.89, 0], lsh: [-0.1, -1, 0],
    ru: [0.7, 0.7, 0], rf: [0.5, 0.85, 0], rr: [0.3, 1, 0], rn: 'grip',
    lu: [-0.7, 0.7, 0], lf: [-0.5, 0.85, 0],
  },
  armCircle: {
    ru: [0.2, 0.15, -1], rf: [0.2, 0.15, -1], rr: [0, 0.2, -1], rn: 'grip',
    lu: [-1, 0.1, 0], lf: [-1, 0.1, 0],
  },
  armsUp: {
    ru: [0.2, 1, 0], rf: [0.1, 1, 0], rr: [0, 1, 0], rn: 'grip',
    lu: [-0.2, 1, 0], lf: [-0.1, 1, 0],
  },
  armsSide: {
    ru: [1, 0.05, 0], rf: [1, 0.05, 0], rr: [1, 0.3, 0], rn: 'grip',
    lu: [-1, 0.05, 0], lf: [-1, 0.05, 0],
  },
  lungeWalk: {
    lean: 2,
    rth: [0.08, -0.45, -0.89], rsh: [0, -0.97, 0.25], lth: [-0.13, -0.85, 0.52], lsh: [-0.04, -0.55, 0.84],
    ru: [0.2, 0.9, 0.0], rf: [0.1, 1, 0], rr: [0, 1, 0], rn: 'grip',
    lu: [-0.2, 0.9, 0], lf: [-0.1, 1, 0],
  },
  twistStretch: {
    twist: 40, ...{ rth: [0.3, -0.95, 0], rsh: [0.05, -1, 0], lth: [-0.3, -0.95, 0], lsh: [-0.05, -1, 0] },
    ru: [1, 0.05, 0], rf: [1, 0.05, 0.1], rr: [1, 0.4, 0], rn: 'grip',
    lu: [-1, 0.05, 0], lf: [-1, 0.05, 0],
  },
  quadStretch: {
    lean: 0,
    rth: [0.05, -1, 0], rsh: [0, -1, 0],
    lth: [-0.05, -0.95, 0.1], lsh: [-0.05, 0.2, 0.98],
    ru: [0.35, -0.8, 0], rf: [0.1, -0.2, -0.9], rr: [0.0, 0.2, -1], rn: 'grip',
    lu: [-0.3, -0.8, 0.3], lf: [-0.05, -0.1, 0.99],
  },
  sitReach: {
    lean: 70,
    rth: [0.18, -0.97, 0], rsh: [0, -1, 0], lth: [-0.18, -0.97, 0], lsh: [0, -1, 0],
    ru: [0.15, -0.9, -0.4], rf: [0.05, -1, -0.1], rr: [0, -0.5, -1], rn: 'grip',
    lu: [-0.15, -0.9, -0.4], lf: [-0.05, -1, -0.1],
  },

  // feeding a shuttle by hand (parent): shuttle held up in front, ready to toss
  feed: {
    lean: 6,
    ru: [0.25, -0.85, -0.45], rf: [0.1, -0.1, -1], rr: [0, 0.9, -0.5], rn: 'grip',
    lu: [-0.2, -0.6, -0.7], lf: [-0.05, 0.4, -0.9],
  },
  celebrate: {
    lift: 0.1,
    rth: [0.2, -0.95, 0], rsh: [0.05, -1, 0], lth: [-0.2, -0.95, 0], lsh: [-0.05, -1, 0],
    ru: [0.4, 0.9, 0], rf: [0.2, 1, 0], rr: [0.1, 1, 0], rn: 'grip',
    lu: [-0.4, 0.9, 0], lf: [-0.2, 1, 0],
  },
  point: {
    ru: [0.15, -0.9, -0.1], rf: [0.05, -0.8, -0.5], rr: [0, -0.3, -1], rn: 'grip',
    lu: [-0.5, -0.1, -0.85], lf: [-0.3, 0.05, -0.95],
  },
  hands: { // waiting, hands on hips
    ru: [0.7, -0.6, 0.1], rf: [-0.5, -0.7, -0.3], rr: [0, -0.4, -1], rn: 'grip',
    lu: [-0.7, -0.6, 0.1], lf: [0.5, -0.7, -0.3],
  },
};
