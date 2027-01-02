// Named poses for the child at the keyboard. Directions are in the body frame: x = right, y = up, z = BACK (the player faces -z).
// A pose only lists what differs from BASE_POSE (standing, arms down). While a hand plays (ikr / ikl = 1) the arm follows the keys instead
// of these directions, but the authored arm is still what the pose blends from and to.
// lean: + bends forward   twist: + turns the chest to the player's left   tilt: + leans to the player's right
// hp: + looks up   lift: metres off the floor (a stool that is too high)   rfy/lfy: foot turn   rfp/lfp: foot pitch (+ toes up)

// seated legs: thighs level (knees a touch lower than the hips), shins straight down, feet flat on the floor
const seated = { rth: [0.1, -0.07, -1], rsh: [0.02, -1, 0.04], lth: [-0.1, -0.07, -1], lsh: [-0.02, -1, 0.04] };
export const LAP = { ru: [0.18, -0.95, -0.12], rf: [-0.15, -0.5, -0.85], lu: [-0.18, -0.95, -0.12], lf: [0.15, -0.5, -0.85] };
// forearms level and forward at keyboard height
const atKeys = { ru: [0.22, -0.78, -0.45], rf: [-0.04, -0.12, -1], lu: [-0.22, -0.78, -0.45], lf: [0.04, -0.12, -1] };

export const POSES = {
  stand: {},
  // standing with arms relaxed at the sides
  relaxed: { ru: [0.1, -1, 0.02], rf: [0.05, -0.9, -0.3], lu: [-0.1, -1, 0.02], lf: [-0.05, -0.9, -0.3] },

  // sitting tall, hands resting on the thighs
  sit: { lean: 3, hp: -4, ...seated, ...LAP },
  // good posture: tall back, head level, hands ready over the keys
  sitReady: { lean: 6, hp: -10, ...seated, ...atKeys },
  // rounded back and head poking forward
  sitSlouch: { lean: 30, hp: -26, ...seated, ru: [0.18, -0.6, -0.78], rf: [-0.04, -0.2, -1], lu: [-0.18, -0.6, -0.78], lf: [0.04, -0.2, -1] },
  // stool too high: feet dangle and the shoulders hunch over the keys
  sitHigh: { lean: 14, hp: -14, lift: 0.1, rth: [0.1, -0.2, -1], rsh: [0.02, -0.96, 0.25], lth: [-0.1, -0.2, -1], lsh: [-0.02, -0.96, 0.25], ...atKeys, ru: [0.2, -0.55, -0.8], lu: [-0.2, -0.55, -0.8] },
  // stool too low: knees up high and the hands reach upwards to the keys
  sitLow: { lean: 4, hp: -6, rth: [0.1, 0.4, -0.92], rsh: [0.02, -1, 0.05], lth: [-0.1, 0.4, -0.92], lsh: [-0.02, -1, 0.05], ru: [0.25, -0.7, -0.4], rf: [-0.04, 0.35, -0.95], lu: [-0.25, -0.7, -0.4], lf: [0.04, 0.35, -0.95] },
  // too far from the keyboard: arms stretched, leaning forward
  sitFar: { lean: 18, hp: -8, ...seated, ru: [0.2, -0.35, -0.92], rf: [-0.04, -0.12, -1], lu: [-0.2, -0.35, -0.92], lf: [0.04, -0.12, -1] },
  // right foot on the sustain pedal: heel down, toes up (up) and pressed (down)
  sitPedalUp: { lean: 6, hp: -10, ...seated, ...atKeys, rfp: 8 },
  sitPedalDown: { lean: 6, hp: -10, ...seated, ...atKeys, rfp: -9, rsh: [0.02, -0.98, -0.12] },
  // hands up and shaking loose (warm-up)
  shake: { shk: 1, rc: 0.3, lc: 0.3, lean: 2, hp: 0, ...seated, ru: [0.4, -0.2, -0.9], rf: [0.25, 0.65, -0.65], lu: [-0.4, -0.2, -0.9], lf: [-0.25, 0.65, -0.65] },
  // arms stretched out to the sides, then up
  armsOut: { rc: 0, lc: 0, ...seated, ru: [1, 0.05, 0], rf: [1, 0.1, 0], lu: [-1, 0.05, 0], lf: [-1, 0.1, 0] },
  armsUp: { rc: 0, lc: 0, ...seated, ru: [0.3, 1, 0], rf: [0.15, 1, 0], lu: [-0.3, 1, 0], lf: [-0.15, 1, 0] },
  // turned a little to the child, listening
  sitBeside: { lean: 8, twist: 28, hp: -8, ...seated, ru: [0.18, -0.95, -0.1], rf: [-0.5, -0.5, -0.7], lu: [-0.18, -0.95, -0.1], lf: [-0.45, -0.55, -0.7] },
  // pointing at the keys with the right hand
  point: { rc: 0.85, rpt: 1, lean: 8, twist: 18, hp: -8, ...seated, ru: [0.45, -0.45, -0.75], rf: [-0.2, -0.3, -0.95], lu: [-0.18, -0.95, -0.1], lf: [0.2, -0.55, -0.8] },
  // hands held out in front, rounded as if over a small ball
  showHands: { lean: 3, hp: -8, ...seated, ru: [0.14, -0.6, -0.72], rf: [0.0, 0.5, -0.8], lu: [-0.14, -0.6, -0.72], lf: [0.0, 0.5, -0.8], rc: 0.42, lc: 0.42 },
  // the same, opening wide and relaxing
  openHands: { lean: 3, hp: -8, ...seated, ru: [0.14, -0.6, -0.72], rf: [0.0, 0.5, -0.8], lu: [-0.14, -0.6, -0.72], lf: [0.0, 0.5, -0.8], spr: 1 },
  // thumbs up: well done
  thumbsUp: { rc: 1, rup: 1, lean: 4, twist: 10, hp: 0, ...seated, ru: [0.5, -0.5, -0.7], rf: [0.2, 0.9, -0.35], lu: [-0.18, -0.95, -0.1], lf: [0.15, -0.5, -0.85] },
  // both hands together in front, clapping a rhythm
  clapIn: { rc: 0, lc: 0, lean: 5, hp: -4, ...seated, ru: [0.3, -0.8, -0.55], rf: [-0.92, -0.18, -0.35], lu: [-0.3, -0.8, -0.55], lf: [0.92, -0.18, -0.35] },
  clapOut: { rc: 0, lc: 0, lean: 5, hp: -4, ...seated, ru: [0.5, -0.75, -0.45], rf: [-0.3, -0.3, -0.9], lu: [-0.5, -0.75, -0.45], lf: [0.3, -0.3, -0.9] },
  // one hand tapping on the thigh while counting
  tap: { lean: 5, hp: -6, ...seated, ru: [0.18, -0.95, -0.12], rf: [-0.1, -0.35, -0.93], lu: [-0.18, -0.95, -0.12], lf: [0.15, -0.5, -0.85] },
};
