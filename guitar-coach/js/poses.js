// Named seated poses for the child and the parent. Directions are in the body frame: x = right, y = up, z = BACK (the player faces -z).
// Each pose only lists what differs from BASE_POSE. When the child holds the guitar the arms are solved from the hands (see viewer.js),
// so these poses mainly set the legs, the back and the head.
// lean: + bends forward   twist: + turns the chest to the player's left   tilt: + leans to the player's right   hp: + looks up
const seat = (k = 0.14, up = -0.04, shin = 0.05) => ({
  rth: [k, up, -1], rsh: [0.03, -1, shin], lth: [-k, up, -1], lsh: [-0.03, -1, shin],
});
const lap = { ru: [0.18, -1, -0.1], rf: [-0.35, -0.3, -0.9], lu: [-0.18, -1, -0.1], lf: [0.35, -0.3, -0.9] };

export const POSES = {
  stand: {},
  // good posture: sit on the front half of a stool, hips a little higher than the knees, feet flat, back long, shoulders soft, head up
  sit: { ...seat(0.16, -0.03), lean: 2, hp: 3, ...lap },
  // looking at the strings with a straight neck (small nod)
  sitLook: { ...seat(0.16, -0.03), lean: 6, hp: -10, ...lap },
  // the habits to fix: round back, head poking forward, shoulders up
  sitSlouch: { ...seat(0.16, -0.03), lean: 26, hp: 18, tilt: 3, ...lap },
  // a stool that is too low: knees higher than the hips, the guitar rides up
  sitLow: { ...seat(0.16, 0.38, 0.32), lean: 12, ...lap },
  // a stool that is too high: feet dangle, the child leans forward to reach
  sitHigh: { rth: [0.16, -0.4, -0.9], rsh: [0.04, -1, 0.1], lth: [-0.16, -0.4, -0.9], lsh: [-0.04, -1, 0.1], lean: 10, ...lap },
  // sitting tall, proud, ready to play
  sitTall: { ...seat(0.16, -0.03), lean: 0, hp: 6, ...lap },
  // clapping rhythms (no guitar in the hands)
  sitClap: { ...seat(0.16, -0.03), lean: 2, hp: 3, ru: [0.3, -0.85, -0.45], rf: [-0.55, 0.05, -0.85], lu: [-0.3, -0.85, -0.45], lf: [0.55, 0.05, -0.85] },
  // arms up: well done!
  sitCheer: { ...seat(0.16, -0.03), lean: -4, hp: 12, ru: [0.55, 0.75, -0.2], rf: [0.35, 0.9, -0.1], lu: [-0.55, 0.75, -0.2], lf: [-0.35, 0.9, -0.1] },
  // shaking out the hands: elbows bent, hands loose
  sitShake: { ...seat(0.16, -0.03), lean: 2, ru: [0.4, -0.8, -0.3], rf: [0.1, 0.4, -0.9], lu: [-0.4, -0.8, -0.3], lf: [-0.1, 0.4, -0.9] },
  // the parent, sitting beside the child on a chair
  parentSit: { ...seat(0.12, -0.03), lean: 6, ru: [0.2, -0.95, -0.1], rf: [-0.4, -0.25, -0.9], lu: [-0.2, -0.95, -0.1], lf: [0.4, -0.25, -0.9] },
  // pointing out where a finger goes
  parentPoint: { ...seat(0.12, -0.03), lean: 10, twist: -10, ru: [0.45, -0.45, -0.75], rf: [0.05, -0.1, -1], lu: [-0.2, -0.95, -0.1], lf: [0.4, -0.25, -0.9] },
  // clapping or tapping the beat
  parentClap: { ...seat(0.12, -0.03), lean: 6, ru: [0.3, -0.85, -0.45], rf: [-0.55, 0.05, -0.85], lu: [-0.3, -0.85, -0.45], lf: [0.55, 0.05, -0.85] },
  // thumbs up (arm raised, hand in a loose fist)
  parentCheer: { ...seat(0.12, -0.03), lean: 2, hp: 6, ru: [0.55, 0.6, -0.45], rf: [0.3, 0.9, -0.2], lu: [-0.2, -0.95, -0.1], lf: [0.4, -0.25, -0.9] },
  // holding the guitar out to show the parts (standing)
  hold: { lean: 0, ru: [0.3, -0.8, -0.5], rf: [-0.5, -0.1, -0.9], lu: [-0.35, -0.7, -0.6], lf: [-0.9, 0.35, -0.3] },
};
