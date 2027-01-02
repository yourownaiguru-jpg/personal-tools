// Named poses for a RIGHT-footed player. Directions are in the body frame: x = right, y = up, z = BACK (the player faces -z).
// Each pose only lists what differs from BASE_POSE (standing, arms relaxed at the sides).
// lean: + bends forward   twist: + turns the chest to the player's left   tilt: + leans to the player's right
// hp: + looks up   lift: metres off the floor   rfy/lfy: foot turn (+ = toes to the left)   rfp/lfp: foot pitch (+ = toes down)
// roll / pitch: tip the whole body (dives): roll + = to the right, pitch + = head forward.
// th = thigh, sh = shin (lower leg), u = upper arm, f = forearm. r = right, l = left.

const wide = { rth: [0.3, -0.9, -0.3], rsh: [0.04, -0.9, 0.42], lth: [-0.3, -0.9, -0.3], lsh: [-0.04, -0.9, 0.42] };

export const POSES = {
  stand: {},
  relaxed: { lu: [-0.1, -1, 0.05], lf: [-0.05, -1, -0.15], ru: [0.15, -1, 0.05], rf: [0.05, -0.9, -0.3] },

  // athletic stance: knees bent, weight forward on the toes, arms loose and out, head up
  ready: {
    lean: 12, hp: 8, ...wide,
    ru: [0.6, -0.6, -0.4], rf: [0.4, -0.3, -0.85], lu: [-0.6, -0.6, -0.4], lf: [-0.4, -0.3, -0.85],
  },

  // BALL MASTERY: sole on top of the ball (right foot forward and toes up)
  soleTap: {
    lean: 8, hp: -12,
    rth: [-0.033, -0.226, -0.974], rsh: [-0.143, -0.988, 0.058], rfp: -8,
    lth: [-0.12, -0.96, -0.25], lsh: [-0.03, -0.95, 0.3],
    ru: [0.45, -0.75, 0.25], rf: [0.3, -0.4, -0.8], lu: [-0.5, -0.65, -0.5], lf: [-0.3, -0.25, -0.9],
  },
  soleTapL: {
    lean: 8, hp: -12,
    lth: [0.033, -0.226, -0.974], lsh: [0.143, -0.988, 0.058], lfp: -8,
    rth: [0.12, -0.96, -0.25], rsh: [0.03, -0.95, 0.3],
    ru: [0.5, -0.65, -0.5], rf: [0.3, -0.25, -0.9], lu: [-0.45, -0.75, 0.25], lf: [-0.3, -0.4, -0.8],
  },
  toeTap: {
    lean: 8, hp: -12,
    rth: [-0.044, -0.312, -0.949], rsh: [-0.131, -0.93, 0.345], rfp: -14,
    lth: [-0.12, -0.96, -0.25], lsh: [-0.03, -0.95, 0.3],
    ru: [0.45, -0.75, 0.25], rf: [0.3, -0.4, -0.8], lu: [-0.5, -0.65, -0.5], lf: [-0.3, -0.25, -0.9],
  },
  toeTapL: {
    lean: 8, hp: -12,
    lth: [0.044, -0.312, -0.949], lsh: [0.131, -0.93, 0.345], lfp: -14,
    rth: [0.12, -0.96, -0.25], rsh: [0.03, -0.95, 0.3],
    ru: [0.5, -0.65, -0.5], rf: [0.3, -0.25, -0.9], lu: [-0.45, -0.75, 0.25], lf: [-0.3, -0.4, -0.8],
  },
  keepUp: {
    lean: 10, hp: -12,
    rth: [0.12, -0.8, -0.55], rsh: [0.05, -0.98, 0.15], rfp: 15,
    lth: [-0.1, -0.95, -0.2], lsh: [-0.03, -0.95, 0.3],
    ru: [0.45, -0.75, -0.35], rf: [0.25, -0.4, -0.85], lu: [-0.5, -0.7, -0.3], lf: [-0.3, -0.4, -0.85],
  },

  // DRIBBLING: a little push with the right foot, body leaning over the ball
  dribbleTouch: {
    lean: 14, hp: 5,
    rth: [0.12, -0.8, -0.58], rsh: [0.05, -0.95, 0.3], rfy: -20, rfp: 10,
    lth: [-0.1, -0.95, 0.15], lsh: [-0.03, -0.85, 0.5],
    ru: [0.7, -0.5, 0.1], rf: [0.45, -0.3, -0.8], lu: [-0.6, -0.6, -0.3], lf: [-0.5, -0.3, -0.8],
  },
  dribbleTouchL: {
    lean: 14, hp: 5,
    lth: [-0.12, -0.8, -0.58], lsh: [-0.05, -0.95, 0.3], lfy: 20, lfp: 10,
    rth: [0.1, -0.95, 0.15], rsh: [0.03, -0.85, 0.5],
    ru: [0.6, -0.6, -0.3], rf: [0.5, -0.3, -0.8], lu: [-0.7, -0.5, 0.1], lf: [-0.45, -0.3, -0.8],
  },
  // running with the ball: one foot back, the other reaching
  runBall: {
    lean: 18, hp: 6,
    rth: [0.1, -0.65, -0.75], rsh: [0.05, -0.8, 0.55],
    lth: [-0.1, -0.85, 0.5], lsh: [-0.04, -0.4, 0.9],
    ru: [0.55, -0.7, 0.45], rf: [0.35, -0.4, -0.7], lu: [-0.55, -0.6, -0.5], lf: [-0.4, -0.3, -0.85],
  },
  // outside-of-the-foot touch
  outsideTouch: {
    lean: 14,
    rth: [0.2, -0.8, -0.55], rsh: [0.1, -0.95, 0.3], rfy: 25, rfp: 12,
    lth: [-0.1, -0.95, 0.1], lsh: [-0.03, -0.9, 0.4],
    ru: [0.6, -0.6, 0.0], rf: [0.4, -0.3, -0.85], lu: [-0.6, -0.6, -0.3], lf: [-0.5, -0.3, -0.8],
  },
  // low and ready to change direction: wide base, body over the ball
  cutLow: {
    lean: 22, ...wide,
    rth: [0.38, -0.75, -0.35], rsh: [0.1, -0.85, 0.5], lth: [-0.22, -0.8, -0.5], lsh: [-0.04, -0.95, 0.3],
    ru: [0.8, -0.35, 0.2], rf: [0.6, -0.15, -0.75], lu: [-0.7, -0.5, -0.3], lf: [-0.5, -0.3, -0.8],
  },

  // PASSING with the inside of the foot
  passBack: { // standing foot beside the ball, kicking foot swings back, toes turned out
    lean: 6, twist: -8,
    rth: [0.28, -0.88, 0.38], rsh: [0.25, -0.5, 0.82], rfy: -75, rfp: 0,
    lth: [-0.1, -0.95, -0.28], lsh: [-0.03, -0.9, 0.42],
    ru: [0.7, -0.6, 0.1], rf: [0.5, -0.4, -0.7], lu: [-0.75, -0.35, -0.2], lf: [-0.5, -0.4, -0.75],
  },
  passHit: { // the inside of the foot meets the ball, locked ankle, eyes down
    lean: 12, twist: 6,
    rth: [0.18, -0.9, -0.38], rsh: [0.15, -0.95, -0.2], rfy: -80, rfp: 0,
    lth: [-0.12, -0.95, -0.25], lsh: [-0.03, -0.85, 0.5],
    ru: [0.75, -0.5, 0.2], rf: [0.55, -0.4, -0.5], lu: [-0.8, -0.3, -0.1], lf: [-0.6, -0.3, -0.7],
  },
  passFollow: { // follow through towards the target
    lean: 10, twist: 8,
    rth: [0.12, -0.7, -0.7], rsh: [0.1, -0.9, -0.4], rfy: -45, rfp: 10,
    lth: [-0.1, -0.95, -0.15], lsh: [-0.03, -0.9, 0.4],
    ru: [0.7, -0.5, 0.2], rf: [0.5, -0.4, -0.5], lu: [-0.75, -0.3, -0.2], lf: [-0.55, -0.4, -0.7],
  },
  // push pass sideways with the left foot is the mirror; keep a mirror of passHit for variety
  passHitL: {
    lean: 12, twist: -6,
    lth: [-0.18, -0.9, -0.38], lsh: [-0.15, -0.95, -0.2], lfy: 80,
    rth: [0.12, -0.95, -0.25], rsh: [0.03, -0.85, 0.5],
    ru: [0.8, -0.3, -0.1], rf: [0.6, -0.3, -0.7], lu: [-0.75, -0.5, 0.2], lf: [-0.55, -0.4, -0.5],
  },

  // SHOOTING with the laces (instep): approach, plant foot beside the ball, big back-swing, locked ankle, follow through
  shootBack: {
    lean: 6, twist: -10, hp: -6,
    rth: [0.1, -0.78, 0.62], rsh: [0.05, -0.12, 0.99], rfp: 40,
    lth: [-0.1, -0.97, -0.2], lsh: [-0.03, -0.9, 0.4],
    ru: [0.85, -0.3, -0.4], rf: [0.7, -0.2, -0.7], lu: [-0.6, -0.4, -0.7], lf: [-0.35, -0.2, -0.9],
  },
  shootHit: {
    lean: 14, twist: 8, hp: -6,
    rth: [0.1, -0.9, -0.42], rsh: [0.08, -0.9, -0.42], rfp: 55,
    lth: [-0.12, -0.96, -0.2], lsh: [-0.03, -0.85, 0.5],
    ru: [0.8, -0.35, 0.1], rf: [0.6, -0.4, -0.5], lu: [-0.7, -0.5, -0.5], lf: [-0.55, -0.3, -0.7],
  },
  shootFollow: {
    lean: 8, twist: 12, lift: 0.04,
    rth: [0.1, -0.35, -0.93], rsh: [0.08, -0.7, -0.7], rfp: 50,
    lth: [-0.1, -0.97, 0.1], lsh: [-0.03, -0.95, 0.3],
    ru: [0.85, -0.2, 0.2], rf: [0.6, -0.2, -0.6], lu: [-0.8, -0.1, -0.5], lf: [-0.6, 0.1, -0.7],
  },
  // lofted pass / chip: lean back a little and lift under the ball
  chipFollow: {
    lean: -8, twist: 6, lift: 0.03, hp: 5,
    rth: [0.1, -0.5, -0.86], rsh: [0.06, -0.85, -0.5], rfp: 45,
    lth: [-0.1, -0.97, 0.1], lsh: [-0.03, -0.95, 0.3],
    ru: [0.9, -0.1, 0.2], rf: [0.7, 0.0, -0.5], lu: [-0.8, -0.2, -0.4], lf: [-0.6, 0.1, -0.7],
  },

  // RECEIVING: foot lifted to meet the ball, then relaxed to cushion it
  receiveReach: {
    lean: 6, hp: -4,
    rth: [0.15, -0.7, -0.7], rsh: [0.1, -0.97, 0.15], rfy: -55,
    lth: [-0.1, -0.95, -0.1], lsh: [-0.03, -0.9, 0.4],
    ru: [0.8, -0.35, -0.1], rf: [0.6, -0.3, -0.6], lu: [-0.8, -0.35, -0.1], lf: [-0.6, -0.3, -0.6],
  },
  receiveCushion: {
    lean: 10, hp: -10,
    rth: [0.12, -0.9, -0.38], rsh: [0.08, -0.95, 0.2], rfy: -50,
    lth: [-0.12, -0.92, -0.2], lsh: [-0.03, -0.85, 0.5],
    ru: [0.75, -0.45, 0.0], rf: [0.5, -0.4, -0.6], lu: [-0.75, -0.45, 0.0], lf: [-0.5, -0.4, -0.6],
  },
  // open body, half turned, looking over the shoulder before the ball arrives
  receiveOpen: {
    lean: 8, twist: 25, hp: 5, ...wide,
    ru: [0.7, -0.5, -0.1], rf: [0.5, -0.3, -0.7], lu: [-0.7, -0.5, -0.1], lf: [-0.5, -0.3, -0.7], lfy: 20,
  },

  // TURNING
  dragBack: { // sole on the ball, pulling it back
    lean: 12, twist: 15,
    rth: [0.1, -0.7, -0.7], rsh: [0.05, -0.97, 0.2], rfp: -20,
    lth: [-0.15, -0.9, 0.0], lsh: [-0.04, -0.85, 0.5],
    ru: [0.7, -0.5, 0.2], rf: [0.5, -0.3, -0.7], lu: [-0.8, -0.3, -0.2], lf: [-0.6, -0.3, -0.7],
  },
  hookTurn: { // inside of the foot hooks the ball round
    lean: 16, twist: -30,
    rth: [0.3, -0.85, -0.35], rsh: [0.15, -0.95, 0.15], rfy: -70,
    lth: [-0.2, -0.9, 0.1], lsh: [-0.04, -0.85, 0.5],
    ru: [0.8, -0.35, 0.2], rf: [0.55, -0.3, -0.6], lu: [-0.8, -0.3, -0.3], lf: [-0.6, -0.3, -0.7],
  },
  cruyff: { // foot swings behind the standing leg and flicks the ball back
    lean: 14, twist: 20,
    rth: [-0.15, -0.9, -0.1], rsh: [-0.3, -0.5, 0.82], rfy: -40, rfp: 15,
    lth: [-0.15, -0.95, -0.1], lsh: [-0.04, -0.85, 0.5],
    ru: [0.9, -0.2, 0.1], rf: [0.6, 0.0, -0.7], lu: [-0.8, -0.4, -0.3], lf: [-0.6, -0.2, -0.7],
  },

  // 1v1: body feint (drop a shoulder, step over the ball)
  feintLeft: {
    lean: 14, tilt: -8, ...wide,
    rth: [0.1, -0.8, -0.6], rsh: [0.02, -0.9, 0.45], rfy: -30,
    lth: [-0.4, -0.88, -0.2], lsh: [-0.15, -0.9, 0.4],
    ru: [0.7, -0.5, 0.1], rf: [0.4, -0.4, -0.8], lu: [-0.8, -0.3, -0.2], lf: [-0.6, -0.2, -0.75],
  },
  pushPast: { // explosive first step
    lean: 28, twist: 8,
    rth: [0.15, -0.5, -0.85], rsh: [0.1, -0.9, 0.4],
    lth: [-0.1, -0.8, 0.6], lsh: [-0.04, -0.3, 0.95],
    ru: [0.4, -0.7, 0.6], rf: [0.3, -0.4, -0.7], lu: [-0.5, -0.5, -0.8], lf: [-0.4, -0.2, -0.9],
  },

  // DEFENDING
  jockey: { // side-on, low, one foot ahead, arms out for balance, weight on the toes
    lean: 14, twist: 10,
    rth: [0.28, -0.82, -0.5], rsh: [0.06, -0.9, 0.42],
    lth: [-0.25, -0.85, 0.4], lsh: [-0.05, -0.85, 0.52],
    ru: [0.85, -0.4, -0.2], rf: [0.75, -0.2, -0.6], lu: [-0.8, -0.4, -0.2], lf: [-0.7, -0.2, -0.65],
  },
  jockeyStep: {
    lean: 14, twist: 10,
    rth: [0.5, -0.82, -0.3], rsh: [0.1, -0.9, 0.42],
    lth: [-0.1, -0.85, 0.3], lsh: [-0.03, -0.85, 0.52],
    ru: [0.85, -0.4, -0.2], rf: [0.75, -0.2, -0.6], lu: [-0.8, -0.4, -0.2], lf: [-0.7, -0.2, -0.65],
  },
  blockTackle: { // foot out, inside of the foot like a wall, strong standing leg bent, eyes on the ball
    lean: 18,
    rth: [0.15, -0.65, -0.74], rsh: [0.1, -0.95, 0.0], rfy: -80,
    lth: [-0.12, -0.7, 0.2], lsh: [-0.03, -0.7, 0.72],
    ru: [0.85, -0.4, 0.1], rf: [0.7, -0.3, -0.5], lu: [-0.85, -0.4, 0.1], lf: [-0.7, -0.3, -0.5],
  },
  recover: { // sprinting back to defend
    lean: 24, twist: -6,
    rth: [0.1, -0.75, 0.6], rsh: [0.05, -0.15, 0.98],
    lth: [-0.1, -0.5, -0.86], lsh: [-0.04, -0.9, 0.4],
    ru: [0.5, -0.7, -0.6], rf: [0.3, 0.2, -0.95], lu: [-0.6, -0.6, 0.6], lf: [-0.4, -0.2, -0.9],
  },

  // THROW-IN: both hands on the ball behind the head, feet apart, back arched
  throwBack: {
    lean: -14, hp: 12, ...wide,
    rth: [0.18, -0.9, -0.3], rsh: [0.05, -0.9, 0.42], lth: [-0.2, -0.85, 0.2], lsh: [-0.04, -0.6, 0.8],
    ru: [0.6, 0.8, 0.3], rf: [-0.7, 0.4, 0.55], lu: [-0.6, 0.8, 0.3], lf: [0.7, 0.4, 0.55],
  },
  throwRelease: {
    lean: 26, hp: 6,
    rth: [0.15, -0.9, -0.2], rsh: [0.05, -0.8, 0.6], lth: [-0.12, -0.7, -0.7], lsh: [-0.05, -0.95, 0.2],
    ru: [0.2, 0.9, -0.4], rf: [0.1, 0.95, -0.5], lu: [-0.2, 0.9, -0.4], lf: [-0.1, 0.95, -0.5],
  },
  throwHold: { // ball held up over the head at the start, both hands
    lean: 4, ...wide,
    ru: [0.4, 0.9, -0.1], rf: [-0.3, 0.8, 0.3], lu: [-0.4, 0.9, -0.1], lf: [0.3, 0.8, 0.3],
  },

  // GOALKEEPING
  gkReady: { // wide, low, hands up in front with soft fingers
    lean: 14, hp: 4, ...wide,
    ru: [0.55, -0.5, -0.65], rf: [0.2, 0.55, -0.8], lu: [-0.55, -0.5, -0.65], lf: [-0.2, 0.55, -0.8],
  },
  gkCatchHigh: { // hands behind the ball, thumbs close, reaching up
    lean: -2, hp: 18,
    rth: [0.1, -0.95, -0.2], rsh: [0.04, -0.95, 0.3], lth: [-0.1, -0.95, 0.0], lsh: [-0.04, -0.95, 0.3],
    ru: [0.22, 0.96, -0.2], rf: [0.1, 0.99, -0.1], lu: [-0.22, 0.96, -0.2], lf: [-0.1, 0.99, -0.1],
  },
  gkScoop: { // ball rolling along the ground: bend down, scoop it up to the chest
    lean: 48, hp: 22, ...wide,
    rth: [0.28, -0.75, -0.6], rsh: [0.04, -0.8, 0.6], lth: [-0.28, -0.75, -0.6], lsh: [-0.04, -0.8, 0.6],
    ru: [0.2, -0.8, -0.5], rf: [0.15, -0.8, -0.55], lu: [-0.2, -0.8, -0.5], lf: [-0.15, -0.8, -0.55],
  },
  gkHug: { // ball hugged into the chest
    lean: 20, hp: 6, ...wide,
    ru: [0.4, -0.85, -0.2], rf: [-0.7, -0.1, -0.7], lu: [-0.4, -0.85, -0.2], lf: [0.7, -0.1, -0.7],
  },
  gkSmother: { // dive at the attacker's feet and cover the ball
    pitch: 62, lift: 0.28, hp: 40,
    rth: [0.15, -0.9, 0.35], rsh: [0.05, -0.55, 0.83], lth: [-0.15, -0.9, 0.35], lsh: [-0.05, -0.55, 0.83],
    ru: [0.2, -0.3, -0.95], rf: [0.2, -0.2, -0.95], lu: [-0.2, -0.3, -0.95], lf: [-0.2, -0.2, -0.95],
  },
  gkDive: { // low dive to the right: hands first, body sideways
    roll: 68, lift: 0.45, hp: 10,
    rth: [0.6, -0.8, 0.0], rsh: [0.6, -0.8, 0.1], lth: [-0.5, -0.85, 0.2], lsh: [-0.3, -0.75, 0.55],
    ru: [0.4, 0.9, -0.1], rf: [0.3, 0.95, -0.1], lu: [-0.1, 0.95, -0.3], lf: [-0.1, 0.9, -0.4],
  },
  gkKneel: { // kneeling dive practice (soft): down on one knee, hands out to the side
    lean: 10, hp: 5,
    rth: [0.4, -0.5, -0.76], rsh: [0.05, -0.85, 0.5], lth: [-0.15, -0.5, 0.85], lsh: [-0.1, -0.15, 0.98],
    ru: [0.9, 0.2, -0.3], rf: [0.7, 0.4, -0.55], lu: [-0.4, -0.2, -0.85], lf: [-0.3, 0.2, -0.95],
  },
  gkRoll: { // roll the ball out underarm like bowling
    lean: 35, ...wide,
    rth: [0.28, -0.75, -0.6], rsh: [0.04, -0.8, 0.6], lth: [-0.2, -0.8, 0.3], lsh: [-0.05, -0.9, 0.4],
    ru: [0.2, -0.5, -0.85], rf: [0.1, -0.6, -0.8], lu: [-0.5, -0.8, 0.3], lf: [-0.3, -0.6, 0.6],
  },
  gkRollBack: {
    lean: 28, ...wide,
    ru: [0.2, -0.6, 0.75], rf: [0.1, -0.7, 0.7], lu: [-0.5, -0.8, 0.3], lf: [-0.3, -0.6, 0.6],
  },
  gkThrowBack: { // overarm throw, ball behind the head
    lean: -8, twist: -35, hp: 10,
    rth: [0.28, -0.88, 0.3], rsh: [0.05, -0.95, 0.3], lth: [-0.25, -0.85, -0.4], lsh: [-0.05, -0.95, 0.3],
    ru: [0.95, 0.2, 0.1], rf: [0.2, 0.9, 0.4], lu: [-0.25, 0.35, -0.9], lf: [-0.2, 0.6, -0.75],
  },
  gkThrowHit: {
    lean: 18, twist: 20,
    rth: [0.28, -0.88, 0.2], rsh: [0.05, -0.95, 0.3], lth: [-0.2, -0.7, -0.7], lsh: [-0.04, -0.95, 0.25],
    ru: [0.1, 0.9, -0.4], rf: [0.05, 0.9, -0.5], lu: [-0.8, -0.4, 0.3], lf: [-0.8, -0.3, 0.2],
  },

  // pushing with both arms (a foul): shown so children can spot it
  pushArms: { lean: 16, rth: [0.2, -0.85, -0.45], rsh: [0.05, -0.9, 0.4], lth: [-0.15, -0.8, 0.3], lsh: [-0.04, -0.7, 0.7], ru: [0.35, -0.3, -0.9], rf: [0.2, -0.1, -0.98], lu: [-0.35, -0.3, -0.9], lf: [-0.2, -0.1, -0.98] },

  // WARM-UP moves
  highKnee: {
    lean: -2, lift: 0.02,
    rth: [0.05, -0.15, -0.99], rsh: [0.0, -0.99, 0.05], lth: [-0.05, -0.99, 0.02], lsh: [0, -1, 0.02],
    ru: [0.3, -0.5, 0.8], rf: [0.05, 0.1, -1], lu: [-0.3, -0.5, -0.8], lf: [-0.05, 0.2, -1],
  },
  highKneeL: {
    lean: -2, lift: 0.02,
    rth: [0.05, -0.99, 0.02], rsh: [0.0, -1, 0.02], lth: [-0.05, -0.15, -0.99], lsh: [0, -0.99, 0.05],
    ru: [0.3, -0.5, -0.8], rf: [0.05, 0.1, -1], lu: [-0.3, -0.5, 0.8], lf: [-0.05, 0.2, -1],
  },
  jackOpen: {
    lift: 0.12,
    rth: [0.45, -0.89, 0], rsh: [0.1, -1, 0], lth: [-0.45, -0.89, 0], lsh: [-0.1, -1, 0],
    ru: [0.7, 0.7, 0], rf: [0.5, 0.85, 0], lu: [-0.7, 0.7, 0], lf: [-0.5, 0.85, 0],
  },
  armCircle: { ru: [0.2, 0.15, -1], rf: [0.2, 0.15, -1], lu: [-1, 0.1, 0], lf: [-1, 0.1, 0] },
  armsUp: { ru: [0.2, 1, 0], rf: [0.1, 1, 0], lu: [-0.2, 1, 0], lf: [-0.1, 1, 0] },
  armsSide: { ru: [1, 0.05, 0], rf: [1, 0.05, 0], lu: [-1, 0.05, 0], lf: [-1, 0.05, 0] },
  lungeWalk: {
    lean: 2,
    rth: [0.08, -0.45, -0.89], rsh: [0, -0.97, 0.25], lth: [-0.05, -0.85, 0.5], lsh: [0, -0.35, 0.94],
    ru: [0.2, 0.9, 0.0], rf: [0.1, 1, 0], lu: [-0.2, 0.9, 0], lf: [-0.1, 1, 0],
  },
  legSwing: { // standing on the left leg, the right leg swings forward and back
    lean: 0,
    rth: [0.05, -0.55, -0.83], rsh: [0.02, -0.97, -0.2],
    ru: [0.9, 0.1, 0], rf: [0.9, 0.1, 0], lu: [-0.9, 0.1, 0], lf: [-0.9, 0.1, 0],
  },
  legSwingBack: {
    lean: 0,
    rth: [0.05, -0.8, 0.6], rsh: [0.02, -0.95, 0.3],
    ru: [0.9, 0.1, 0], rf: [0.9, 0.1, 0], lu: [-0.9, 0.1, 0], lf: [-0.9, 0.1, 0],
  },
  twistStretch: {
    twist: 40, rth: [0.3, -0.95, 0], rsh: [0.05, -1, 0], lth: [-0.3, -0.95, 0], lsh: [-0.05, -1, 0],
    ru: [1, 0.05, 0], rf: [1, 0.05, 0.1], lu: [-1, 0.05, 0], lf: [-1, 0.05, 0],
  },
  quadStretch: {
    rth: [0.05, -1, 0], rsh: [0, -1, 0], lth: [-0.05, -0.95, 0.1], lsh: [-0.05, 0.2, 0.98],
    ru: [0.35, -0.8, 0], rf: [0.1, -0.2, -0.9], lu: [-0.3, -0.8, 0.3], lf: [-0.05, -0.1, 0.99],
  },
  sitReach: {
    lean: 70, rth: [0.18, -0.97, 0], rsh: [0, -1, 0], lth: [-0.18, -0.97, 0], lsh: [0, -1, 0],
    ru: [0.15, -0.9, -0.4], rf: [0.05, -1, -0.1], lu: [-0.15, -0.9, -0.4], lf: [-0.05, -1, -0.1],
  },
  sideLunge: {
    lean: 10, rth: [0.85, -0.5, 0], rsh: [0.1, -0.98, 0.1], lth: [-0.1, -0.95, 0], lsh: [0, -1, 0],
    ru: [0.2, -0.8, -0.5], rf: [-0.3, -0.5, -0.8], lu: [-0.2, -0.8, -0.5], lf: [0.3, -0.5, -0.8],
  },
  celebrate: {
    lift: 0.1,
    rth: [0.2, -0.95, 0], rsh: [0.05, -1, 0], lth: [-0.2, -0.95, 0], lsh: [-0.05, -1, 0],
    ru: [0.4, 0.9, 0], rf: [0.2, 1, 0], lu: [-0.4, 0.9, 0], lf: [-0.2, 1, 0],
  },
  point: {
    ru: [0.15, -0.9, -0.1], rf: [0.05, -0.8, -0.5], lu: [-0.5, -0.1, -0.85], lf: [-0.3, 0.05, -0.95],
  },
  hands: { ru: [0.7, -0.6, 0.1], rf: [-0.5, -0.7, -0.3], lu: [-0.7, -0.6, 0.1], lf: [0.5, -0.7, -0.3] },
  // referee / linesperson: arm out sideways pointing (a free kick or a throw-in direction) and a flag arm up
  refPoint: { ru: [0.95, 0.2, -0.3], rf: [0.95, 0.15, -0.3], lu: [-0.2, -0.95, 0.1], lf: [-0.1, -0.95, -0.2] },
  flagUp: { ru: [0.3, 0.95, -0.1], rf: [0.2, 1, -0.1], lu: [-0.2, -0.95, 0.1], lf: [-0.1, -0.95, -0.2] },
  // parent rolling or tossing a ball underarm
  feed: { lean: 20, ru: [0.25, -0.7, -0.65], rf: [0.1, -0.6, -0.8], lu: [-0.3, -0.7, -0.6], lf: [-0.1, -0.5, -0.8] },
  feedHold: { lean: 10, ru: [0.3, -0.6, -0.6], rf: [0.2, -0.4, -0.9], lu: [-0.3, -0.6, -0.6], lf: [-0.2, -0.4, -0.9] },
  // ---------------------------------------------------------------- STEPPING AND FOOTWORK (v2)
  // knees well bent, like sitting back on a low chair, weight on the toes, arms forward for balance
  bend: {
    lean: 24, hp: 8,
    rth: [0.22, -0.62, -0.75], rsh: [0.04, -0.88, 0.47], lth: [-0.22, -0.62, -0.75], lsh: [-0.04, -0.88, 0.47],
    ru: [0.5, -0.55, -0.6], rf: [0.3, -0.2, -0.9], lu: [-0.5, -0.55, -0.6], lf: [-0.3, -0.2, -0.9],
  },
  // the tiny hop before you move: both feet off the floor, wide base, about to land on the toes
  splitStep: {
    lean: 10, hp: 8, ...wide,
    rth: [0.32, -0.88, -0.3], rsh: [0.04, -0.85, 0.5], lth: [-0.32, -0.88, -0.3], lsh: [-0.04, -0.85, 0.5],
    ru: [0.6, -0.6, -0.4], rf: [0.4, -0.3, -0.85], lu: [-0.6, -0.6, -0.4], lf: [-0.4, -0.3, -0.85],
  },
  // one stride: right foot forward, left foot pushing off behind (arms swing the opposite way)
  strideR: {
    lean: 10, hp: 5,
    rth: [0.08, -0.7, -0.71], rsh: [0.04, -0.95, 0.3], lth: [-0.08, -0.75, 0.66], lsh: [-0.04, -0.55, 0.83], lfp: 30,
    ru: [0.3, -0.75, 0.55], rf: [0.2, -0.55, -0.4], lu: [-0.3, -0.7, -0.6], lf: [-0.2, -0.3, -0.9],
  },
  strideL: {
    lean: 10, hp: 5,
    lth: [-0.08, -0.7, -0.71], lsh: [-0.04, -0.95, 0.3], rth: [0.08, -0.75, 0.66], rsh: [0.04, -0.55, 0.83], rfp: 30,
    lu: [-0.3, -0.75, 0.55], lf: [-0.2, -0.55, -0.4], ru: [0.3, -0.7, -0.6], rf: [0.2, -0.3, -0.9],
  },
  // the last step before a PASS: left foot lands beside the ball, standing knee bent, kicking foot trailing
  plantPass: {
    lean: 8, twist: -6,
    lth: [-0.1, -0.84, -0.5], lsh: [-0.03, -0.9, 0.42],
    rth: [0.12, -0.9, 0.3], rsh: [0.06, -0.7, 0.7], rfy: -40,
    ru: [0.7, -0.6, 0.1], rf: [0.5, -0.4, -0.7], lu: [-0.75, -0.35, -0.2], lf: [-0.5, -0.4, -0.75],
  },
  // the long last step before a SHOT: left foot plants beside the ball, knee bent, right leg swinging back
  plantShoot: {
    lean: 8, twist: -8, hp: -8,
    lth: [-0.1, -0.8, -0.58], lsh: [-0.03, -0.92, 0.38],
    rth: [0.1, -0.7, 0.7], rsh: [0.05, -0.2, 0.98], rfp: 40,
    ru: [0.85, -0.3, -0.4], rf: [0.7, -0.2, -0.7], lu: [-0.6, -0.4, -0.7], lf: [-0.35, -0.2, -0.9],
  },
  // JOCKEY side-steps: step 1 the lead foot slides out, step 2 the trailing foot slides in (never cross the feet)
  jockeyOut: {
    lean: 14, twist: 10,
    rth: [0.7, -0.7, -0.15], rsh: [0.1, -0.95, 0.25], lth: [-0.12, -0.85, -0.3], lsh: [-0.04, -0.88, 0.45],
    ru: [0.85, -0.4, -0.2], rf: [0.75, -0.2, -0.6], lu: [-0.8, -0.4, -0.2], lf: [-0.7, -0.2, -0.65],
  },
  jockeyIn: {
    lean: 14, twist: 10,
    rth: [0.22, -0.85, -0.42], rsh: [0.05, -0.88, 0.47], lth: [-0.22, -0.85, -0.42], lsh: [-0.05, -0.88, 0.47],
    ru: [0.85, -0.4, -0.2], rf: [0.75, -0.2, -0.6], lu: [-0.8, -0.4, -0.2], lf: [-0.7, -0.2, -0.65],
  },
  // JUMPS: knees bent and arms back before the push, soft knees over the toes on landing, and a header at the top of the jump
  jumpLand: {
    lean: 22, hp: 4,
    rth: [0.2, -0.72, -0.64], rsh: [0.03, -0.86, 0.5], lth: [-0.2, -0.72, -0.64], lsh: [-0.03, -0.86, 0.5],
    ru: [0.5, -0.65, -0.55], rf: [0.3, -0.25, -0.9], lu: [-0.5, -0.65, -0.55], lf: [-0.3, -0.25, -0.9],
  },
  headBack: {
    lean: -14, hp: 2,
    rth: [0.12, -0.97, 0.1], rsh: [0.03, -0.8, 0.6], lth: [-0.12, -0.97, 0.1], lsh: [-0.03, -0.8, 0.6],
    ru: [0.72, -0.15, -0.65], rf: [0.35, 0.2, -0.9], lu: [-0.72, -0.15, -0.65], lf: [-0.35, 0.2, -0.9],
  },
  headHit: {
    lean: 12, hp: 8,
    rth: [0.1, -0.97, -0.2], rsh: [0.03, -0.97, 0.2], lth: [-0.1, -0.97, -0.2], lsh: [-0.03, -0.97, 0.2],
    ru: [0.62, -0.5, 0.35], rf: [0.4, -0.25, -0.85], lu: [-0.62, -0.5, 0.35], lf: [-0.4, -0.25, -0.85],
  },
  // LADDER feet: in (feet close, light hop) and out (feet wide)
  ladderIn: {
    lean: 12, hp: 6,
    rth: [0.05, -0.95, -0.2], rsh: [0.02, -0.9, 0.4], lth: [-0.05, -0.95, -0.2], lsh: [-0.02, -0.9, 0.4],
    ru: [0.55, -0.65, -0.4], rf: [0.35, -0.3, -0.85], lu: [-0.55, -0.65, -0.4], lf: [-0.35, -0.3, -0.85],
  },
  ladderOut: {
    lean: 12, hp: 6,
    rth: [0.55, -0.82, -0.12], rsh: [0.1, -0.92, 0.35], lth: [-0.55, -0.82, -0.12], lsh: [-0.1, -0.92, 0.35],
    ru: [0.65, -0.6, -0.4], rf: [0.45, -0.3, -0.85], lu: [-0.65, -0.6, -0.4], lf: [-0.45, -0.3, -0.85],
  },
  // GOALKEEPER shuffle: lead foot steps out to the side, hands stay up and ready
  gkSlide: {
    lean: 14, hp: 4,
    rth: [0.72, -0.68, -0.12], rsh: [0.1, -0.95, 0.25], lth: [-0.14, -0.85, -0.3], lsh: [-0.04, -0.88, 0.45],
    ru: [0.55, -0.5, -0.65], rf: [0.2, 0.55, -0.8], lu: [-0.55, -0.5, -0.65], lf: [-0.2, 0.55, -0.8],
  },
  // a one-leg balance with the other foot hovering over the ball
  balance: {
    lean: 8, hp: -8,
    rth: [0.1, -0.78, -0.62], rsh: [0.05, -0.95, 0.3], rfp: -20,
    lth: [-0.05, -0.99, 0.0], lsh: [-0.02, -1, 0.05],
    ru: [0.9, -0.2, -0.2], rf: [0.8, -0.1, -0.4], lu: [-0.9, -0.2, -0.2], lf: [-0.8, -0.1, -0.4],
  },
  // sitting or resting is shown with 'hands'
};
