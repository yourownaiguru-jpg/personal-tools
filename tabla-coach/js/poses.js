// Named body poses and hand states. Pure data and maths (no three.js), so tests and the validator can use it.
// A pose is a partial pose (see rig.js: lean/twist/tilt/hp/hy angles in degrees, leg vectors); hand states set one hand (wrist target, fingers, curls).
import { v3, fingersFrom } from './hand.js';
import { solveStroke, STROKE, readyHand, kneeHand } from './strokes.js';

const SIT = {}; // cross-legged is the default of rig.js

export const POSES = {
  sit: { lean: 3, hp: -14, ...SIT },                  // relaxed and upright, looking down at the drums
  sitTall: { lean: 0, hp: -2 },                       // "tall like a mountain": the back straight, chin level
  lookUp: { lean: 0, hp: 8 },
  lookDown: { lean: 8, hp: -28 },
  slouch: { lean: 26, hp: -30, tilt: 5 },             // the common mistake: round back and head dropped
  bow: { lean: 40, hp: -22 },                         // the bow of respect
  leanIn: { lean: 10, hp: -20 },
  twistToKid: { lean: 2, twist: 28, hp: -8, hy: 10 }, // for the parent, turned a little towards the child
  tiltOver: { lean: 3, tilt: 9, hp: -14 },            // another mistake: leaning to one side
  // sitting on the heels (vajrasana), for children who cannot sit cross-legged yet
  kneel: { lean: 3, hp: -14, rth: [0.12, -0.7, -0.7], rsh: [0.0, 0.05, 1], lth: [-0.12, -0.7, -0.7], lsh: [0.0, 0.05, 1] },
  // one leg tucked, the other knee up: another comfortable way
  halfLotus: { lean: 3, hp: -14, rth: [0.7, -0.35, -0.6], rsh: [-0.95, 0.0, -0.3], lth: [-0.55, -0.1, -0.8], lsh: [0.7, 0.0, -0.7] },
};

// two hands at the chest, palms together (namaste)
function namaste(s = 0.9) {
  const k = s / 0.9;
  const o = {};
  for (const [h, sd] of [['r', 1], ['l', -1]]) {
    Object.assign(o, { [h + 'x']: sd * 0.022, [h + 'y']: 0.36 * k, [h + 'z']: -0.2 * k, [h + 'd']: v3.norm([0, 0.96, -0.28]), [h + 'n']: v3.norm([-sd, 0, 0]), [h + 'sp']: 0.0, [h + 'el']: 0.45 });
    [0.1, 0.05, 0.05, 0.05, 0.08].forEach((c, i) => { o[h + (i + 1)] = c; });
  }
  return o;
}

// the parent's hands: clap (tali) and wave (khali). Authored for a parent of scale 1.12 sitting beside the child.
function pHand(hand, kind) {
  const sd = hand === 'R' ? 1 : -1, k = hand.toLowerCase(), o = {};
  const set = (x, y, z, d, n, curl, sp, el) => { Object.assign(o, { [k + 'x']: x, [k + 'y']: y, [k + 'z']: z, [k + 'd']: v3.norm(d), [k + 'n']: v3.norm(n), [k + 'sp']: sp, [k + 'el']: el }); [curl, curl, curl, curl, curl * 1.2].forEach((c, i) => { o[k + (i + 1)] = c; }); };
  switch (kind) {
    case 'open': case 'fist': case 'flat': case 'wristUp': case 'wristDown': return freeHand(hand, name, scale);
    case 'clapOpen': set(sd * 0.2, 0.58, -0.3, [-sd * 0.25, 0.9, -0.3], [-sd, 0.1, 0], 0.08, 0.2, 0.5); break;
    case 'clapShut': set(sd * 0.03, 0.58, -0.32, [-sd * 0.05, 0.95, -0.3], [-sd, 0.05, 0], 0.05, 0.0, 0.5); break;
    case 'waveA': set(sd * 0.3, 0.52, -0.3, [sd * 0.4, 0.55, -0.7], [0, 1, 0.1], 0.12, 0.35, 0.6); break;
    case 'waveB': set(sd * 0.3, 0.56, -0.3, [sd * 0.5, 0.2, -0.8], [0, 1, -0.25], 0.12, 0.35, 0.6); break;
    case 'lap': set(sd * 0.25, 0.22, -0.18, [sd * 0.5, -0.15, -0.8], [0, -1, -0.1], 0.2, 0.1, 0.35); break;
    case 'point': {
      set(sd * 0.22, 0.48, -0.4, [-0.1, -0.35, -0.9], [0, -1, -0.15], 0.25, 0.0, 0.4);
      o[k + '1'] = 0.9; o[k + '3'] = 0.85; o[k + '4'] = 0.85; o[k + '5'] = 0.85; o[k + '2'] = 0.0; break; // index finger out
    }
    case 'thumbs': {
      set(sd * 0.2, 0.55, -0.34, [0, 0.8, -0.6], [-sd, 0, 0.3], 0.9, 0.0, 0.5); o[k + '1'] = 0.0; break; // a fist with the thumb up
    }
    default: throw new Error('unknown parent hand ' + kind);
  }
  return o;
}

// free hands at the chest for warm-ups: 'open' (spread, fingers long), 'fist', 'wristUp' / 'wristDown' (the hand bent at the wrist)
function freeHand(hand, kind, scale) {
  const sd = hand === 'R' ? 1 : -1, k = hand.toLowerCase(), k9 = scale / 0.9, o = {};
  const dirs = { open: [sd * 0.1, 0.5, -0.85], fist: [sd * 0.1, 0.4, -0.9], flat: [sd * 0.1, 0.1, -1], wristUp: [sd * 0.1, 0.85, -0.5], wristDown: [sd * 0.1, -0.7, -0.7] };
  const curls = { open: [0.0, 0.0, 0.0, 0.0, 0.0], fist: [0.8, 0.95, 0.95, 0.95, 0.95], flat: [0.05, 0.02, 0.02, 0.02, 0.02], wristUp: [0.1, 0.05, 0.05, 0.05, 0.05], wristDown: [0.1, 0.05, 0.05, 0.05, 0.05] };
  Object.assign(o, { [k + 'x']: sd * 0.17 * k9, [k + 'y']: 0.42 * k9, [k + 'z']: -0.3 * k9, [k + 'd']: v3.norm(dirs[kind]), [k + 'n']: v3.norm([-sd * 0.3, -1, -0.2]), [k + 'sp']: kind === 'open' ? 1 : 0.1, [k + 'el']: 0.4 });
  curls[kind].forEach((c, i) => { o[k + (i + 1)] = c; });
  return o;
}

// A hand state may be written with five curls (r1 thumb ... r5 little, 0 straight, 1 a fist) and a spread (rsp): turn them into joint angles.
function withAngles(o, k) {
  if (o[k + '1'] === undefined) return o;
  const r = { ...o }; fingersFrom([1, 2, 3, 4, 5].map((i) => o[k + i] ?? 0.25), o[k + 'sp'] ?? 0.1).flat().forEach((x, i) => { r[k + 'q' + i] = x; });
  for (const i of [1, 2, 3, 4, 5, 'sp']) delete r[k + i];
  return r;
}

// hand state by name: 'knee', 'ready', 'namaste', 'clapOpen' ... or 'Na' / 'Na:hover' / 'Na:contact' / 'Ge:after'
export function handState(name, hand, scale = 0.9) { return withAngles(stateOf(name, hand, scale), hand.toLowerCase()); }
function stateOf(name, hand, scale) {
  if (typeof name === 'object') return name;
  const k = hand.toLowerCase();
  const pick = (o) => { const r = {}; for (const key of Object.keys(o)) if (key[0] === k) r[key] = o[key]; return r; };
  switch (name) {
    case 'knee': return kneeHand(hand, scale);
    case 'ready': return readyHand(hand);
    case 'namaste': return pick(namaste(scale));
    case 'open': case 'fist': case 'flat': case 'wristUp': case 'wristDown': return freeHand(hand, name, scale);
    case 'clapOpen': case 'clapShut': case 'waveA': case 'waveB': case 'lap': case 'point': case 'thumbs': return pHand(hand, name);
    default: {
      const [st, ph] = name.split(':');
      if (STROKE[st]) {
        const sol = solveStroke(st);
        if (sol.side !== hand) throw new Error(`${st} is played by the ${sol.side} hand`);
        return sol[ph || 'hover'];
      }
      throw new Error('unknown hand state ' + name);
    }
  }
}
