// Named poses for the body. Directions are in the body frame: x = right, y = up, z = BACK (the player faces -z).
// Each pose only lists what differs from BASE_POSE (standing, arms down).
// lean: + bends forward   twist: + turns the chest to the player's left   tilt: + leans to the player's right
// hp: + looks up   lift: metres off the floor   rfy/lfy: foot turn   rfp/lfp: foot pitch (- = toes down)
// While a child is playing, the arms and feet are solved from the stroke plan (play.js), so the seated poses mostly set the back,
// the head and the thighs. The arm vectors are used for the standing warm-up and for the parent.

const seatedLegs = { rth: [0.08, -0.12, -1], rsh: [0.0, -1, 0.06], lth: [-0.08, -0.12, -1], lsh: [0.0, -1, 0.06] };
const lap = { ru: [0.18, -0.95, -0.2], rf: [0.05, -0.42, -0.9], lu: [-0.18, -0.95, -0.2], lf: [-0.05, -0.42, -0.9] };

export const POSES = {
  stand: {},
  relaxed: { lu: [-0.1, -1, 0.05], lf: [-0.05, -1, -0.15], ru: [0.15, -1, 0.05], rf: [0.05, -0.8, -0.6] },

  // GOOD SEATED POSTURE: hips a little higher than the knees, back tall and a little forward from the hips, head up, feet on the pedals
  sit: { lean: 7, ...seatedLegs, ...lap },
  // sitting tall and still (the "start" pose before the first stroke)
  sitTall: { lean: 3, ...seatedLegs, ...lap },
  // leaning a little more to reach the far cymbals and toms
  sitReach: { lean: 14, twist: -4, ...seatedLegs, ...lap },
  // leaning to listen / look down at the hands
  sitLook: { lean: 9, hp: 14, ...seatedLegs, ...lap },

  // WRONG: throne too low (knees higher than hips: the back rounds, the thighs fight the snare)
  sitLow: { lean: 20, hp: -6, rth: [0.08, 0.3, -1], rsh: [0.0, -1, 0.05], lth: [-0.08, 0.3, -1], lsh: [0.0, -1, 0.05], ...lap },
  // WRONG: throne too high (legs nearly straight, toes stretch for the pedals)
  sitHigh: { lean: 4, rth: [0.08, -0.52, -0.85], rsh: [0.0, -1, 0.3], lth: [-0.08, -0.52, -0.85], lsh: [0.0, -1, 0.3], ...lap },
  // WRONG: slouched, rounded back, head dropped
  slouch: { lean: 30, hp: -22, ...seatedLegs, ...lap },

  // standing warm-up poses (arms only)
  armsOut: { ru: [1, 0.05, 0], rf: [1, 0.1, 0], lu: [-1, 0.05, 0], lf: [-1, 0.1, 0] },
  armsUp: { ru: [0.3, 1, 0], rf: [0.1, 1, 0], lu: [-0.3, 1, 0], lf: [-0.1, 1, 0] },
  armsFront: { ru: [0.3, -0.2, -1], rf: [0.2, -0.1, -1], lu: [-0.3, -0.2, -1], lf: [-0.2, -0.1, -1] },
  armCross: { ru: [-0.7, 0.1, -0.7], rf: [-1, 0.05, -0.1], lu: [-0.2, -0.3, -0.8], lf: [0.6, 0.2, -0.8] },
  shakeL: { ru: [0.2, -0.9, -0.4], rf: [0.2, -0.6, -0.7], lu: [-0.2, -0.9, -0.4], lf: [-0.2, -0.6, -0.7], twist: 8 },
  shakeR: { ru: [0.2, -0.9, -0.4], rf: [0.1, -0.2, -0.95], lu: [-0.2, -0.9, -0.4], lf: [-0.1, -0.2, -0.95], twist: -8 },
  shrug: { ru: [0.3, -1, 0.0], rf: [0.1, -1, -0.1], lu: [-0.3, -1, 0.0], lf: [-0.1, -1, -0.1] },
  wristsA: { ru: [0.2, -0.5, -0.85], rf: [0.2, 0.0, -1], lu: [-0.2, -0.5, -0.85], lf: [-0.2, 0.0, -1] },
  wristsB: { ru: [0.2, -0.5, -0.85], rf: [0.3, 0.45, -0.85], lu: [-0.2, -0.5, -0.85], lf: [-0.3, 0.45, -0.85] },
  wristsC: { ru: [0.2, -0.5, -0.85], rf: [0.3, -0.45, -0.85], lu: [-0.2, -0.5, -0.85], lf: [-0.3, -0.45, -0.85] },
  // the parent: sits beside, hands on knees, points, counts, gives a thumbs-up
  sitRest: { lean: 4, ...seatedLegs, ru: [0.2, -0.9, -0.3], rf: [0.15, -0.5, -0.85], lu: [-0.2, -0.9, -0.3], lf: [-0.15, -0.5, -0.85] },
  sitPoint: { lean: 6, twist: 12, ...seatedLegs, ru: [0.45, -0.2, -0.85], rf: [0.35, 0.0, -0.95], lu: [-0.2, -0.9, -0.3], lf: [-0.15, -0.5, -0.85] },
  sitCount: { lean: 5, hp: 6, ...seatedLegs, ru: [0.35, -0.55, -0.75], rf: [0.2, 0.6, -0.8], lu: [-0.2, -0.9, -0.3], lf: [-0.15, -0.5, -0.85] },
  sitCountB: { lean: 5, hp: 6, ...seatedLegs, ru: [0.35, -0.55, -0.75], rf: [0.2, -0.1, -0.95], lu: [-0.2, -0.9, -0.3], lf: [-0.15, -0.5, -0.85] },
  sitThumb: { lean: 3, hp: 4, ...seatedLegs, ru: [0.5, -0.4, -0.7], rf: [0.2, 0.9, -0.4], lu: [-0.2, -0.9, -0.3], lf: [-0.15, -0.5, -0.85] },
  // taking a break: sitting back, hands on the lap
  sitBreak: { lean: -4, hp: 4, ...seatedLegs, ...lap },
};
