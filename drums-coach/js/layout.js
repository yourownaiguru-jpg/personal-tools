// Where everything is in the practice corner (metres). The child sits on the throne at the origin and faces -z (towards the kit).
// x: the child's right is +x. y: up. Heights are of the playing surface (the head or the cymbal bow).
// Pure data (no three.js), so the content tests can read it too.

export const THRONE = { x: 0, z: 0, h: 0.32, r: 0.17 };
// the child sits this far back from the origin (the throne follows): the hands then land with relaxed, bent elbows
export const KID_Z = 0.12;

// the drum or cymbal behind each voice: where a stick tip lands (c), size (r, metres), and the words used in the app
export const PARTS = {
  kd: { name: 'Bass drum (kick)', short: 'Kick', c: [0.10, 0.15, -0.545], r: 0.2, limb: 'RF', color: '#d9574a', note: 'Played with the right foot on the pedal.' },
  sn: { name: 'Snare drum', short: 'Snare', c: [0.0, 0.60, -0.43], r: 0.15, limb: 'L', color: '#3b6fd6', note: 'The crisp, loud drum between your knees. Left hand does most of the work.' },
  hc: { name: 'Hi-hat (closed)', short: 'Hi-hat', c: [-0.39, 0.745, -0.36], r: 0.14, limb: 'R', color: '#e0b43c', note: 'Two small cymbals on a stand. The right hand rides on top; the left foot opens and shuts them.' },
  ho: { name: 'Hi-hat (open)', short: 'Open hat', c: [-0.39, 0.745, -0.36], r: 0.14, limb: 'R', color: '#e0b43c', note: 'Foot up: the cymbals sizzle.' },
  hp: { name: 'Hi-hat pedal', short: 'Hat pedal', c: [-0.13, 0.09, -0.36], r: 0.05, limb: 'LF', color: '#e0b43c', note: 'The left foot presses it: "chick".' },
  t1: { name: 'High tom', short: 'Tom 1', c: [-0.14, 0.645, -0.62], r: 0.115, limb: 'R', color: '#2f9e8f', note: 'The small tom on the bass drum: the highest drum.' },
  t2: { name: 'Mid tom', short: 'Tom 2', c: [0.16, 0.645, -0.62], r: 0.13, limb: 'R', color: '#2f9e8f', note: 'The next tom, a little lower in pitch.' },
  ft: { name: 'Floor tom', short: 'Floor tom', c: [0.42, 0.53, -0.28], r: 0.17, limb: 'R', color: '#2f9e8f', note: 'The big tom on its own legs: the deepest drum.' },
  cr: { name: 'Crash cymbal', short: 'Crash', c: [-0.27, 0.93, -0.50], r: 0.17, limb: 'R', color: '#e0b43c', note: 'A loud splash to mark the start of a new part.' },
  rd: { name: 'Ride cymbal', short: 'Ride', c: [0.50, 0.80, -0.50], r: 0.19, limb: 'R', color: '#e0b43c', note: 'A big cymbal for a steady, ringing pattern.' },
};
export const SOUND_OF = { kd: 'kd', sn: 'sn', hc: 'hc', ho: 'ho', hp: 'hp', t1: 't1', t2: 't2', ft: 'ft', cr: 'cr', rd: 'rd', rm: 'rm' };

// waypoints (stick tip, foot) for moves that do not hit anything
export const WAY = {
  lapR: [0.09, 0.66, -0.42], lapL: [-0.09, 0.66, -0.42],     // sticks held ready just above the snare (the "rest" position)
  readyR: [0.05, 0.65, -0.43], readyL: [-0.05, 0.65, -0.43], // hovering over the snare
  upR: [0.10, 0.92, -0.22], upL: [-0.10, 0.92, -0.22],       // sticks raised (the "ready" position)
  padR: [0.12, 0.5, -0.45], padL: [-0.12, 0.5, -0.45],
};

// the foot pedals: the ankle sits here when the foot rests on the board (x, z). Heights are set by the play engine.
export const FEET = { R: { x: 0.12, z: -0.36, yaw: 0 }, L: { x: -0.13, z: -0.36, yaw: 0 } };

// default hand for each voice (a right-handed child; a left-handed child just mirrors everything)
export const DEFAULT_LIMB = { kd: 'RF', hp: 'LF', sn: 'L', hc: 'R', ho: 'R', t1: 'R', t2: 'R', ft: 'R', cr: 'R', rd: 'R' };
