// Repeating moves for warm-ups and stretches. A move is a function of the phase u (0..1 = one rep), not a list of frozen poses:
// it says where the two feet, the hips and the hands are at every moment, and two-bone IK bends the knees and elbows to match.
// So a planted foot stays planted, a jump leaves the floor, and a move can be played slowly, at real speed or for any number of reps.
// Body frame: x = right, y = up, z = BACK (the player faces -z). Metres, before the actor's scale. No THREE here, so Node can test it.
// This file and reps.js are the same in every sports and martial arts coach.
//
// at(u, k, n) returns { feet: { R: [x, y, z], L: [...] }, h, off: [x, z], lean, twist, tilt, hp, ru, rf, lu, lf, pitch: { R, L }, yaw: { R, L }, rr, rn }
//   feet: each ankle, relative to where the player stands (y = 0 is standing on the floor); h: height of the hips; off: how far the hips have moved
//   k, n: the number of this rep and how many there are (moves that change side or direction use them)
export const BODY = { thigh: 0.33, shin: 0.31, sole: 0.06, upper: 0.25, fore: 0.23, hipW: 0.075, shW: 0.16, shY: 0.41 };

const TAU = Math.PI * 2, D2R = Math.PI / 180;
const sin = Math.sin, cos = Math.cos;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mix = (a, b, x) => a + (b - a) * x;
const mixV = (a, b, x) => a.map((v, i) => mix(v, b[i], x));
const ss = (a, b, x) => { const v = clamp((x - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const bump = (a, b, x) => (x <= a || x >= b ? 0 : sin(Math.PI * (x - a) / (b - a)));
const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const fr = (x) => x - Math.floor(x);

// Two-bone IK: directions of the two bones from `a` to `b`, the joint pushed towards `pole`. over: how far out of reach b was.
export function bones(a, b, l1, l2, pole) {
  let d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const D0 = Math.hypot(...d) || 1e-6, D = clamp(D0, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.002);
  d = d.map((x) => x / D0);
  const a1 = (l1 * l1 - l2 * l2 + D * D) / (2 * D), hh = Math.sqrt(Math.max(0, l1 * l1 - a1 * a1));
  const pd = pole[0] * d[0] + pole[1] * d[1] + pole[2] * d[2];
  const n = norm(pole.map((x, i) => x - pd * d[i]));
  const j = d.map((x, i) => x * a1 + n[i] * hh), e = d.map((x) => x * D);
  return { first: norm(j), second: norm(e.map((x, i) => x - j[i])), end: e, over: D0 - (l1 + l2) };
}

// Arm directions so that a hand reaches the point p of the hips' frame, whatever the lean of the back.
function reach(side, p, lean = 0, pole) {
  const B = BODY, sd = side === 'R' ? 1 : -1, c = cos(lean * D2R), s = sin(lean * D2R);
  const q = [p[0], (p[1] - 0.05) * c - p[2] * s, (p[1] - 0.05) * s + p[2] * c]; // hips' frame -> chest frame (undo the bend forward)
  const r = bones([sd * B.shW, B.shY - 0.05, 0], q, B.upper, B.fore + 0.03, pole || [sd * 0.8, -0.5, 0.5]);
  return side === 'R' ? { ru: r.first, rf: r.second } : { lu: r.first, lf: r.second };
}
// running arms: elbow at a right angle, swinging from the shoulder (sw: -1 back .. 1 forward)
function runArm(side, sw, amp = 42) {
  const sd = side === 'R' ? 1 : -1, a = (sw * amp - 8) * D2R, b = a + (88 + 12 * sw) * D2R;
  const u = [sd * 0.2, -cos(a), -sin(a)], f = [-sd * 0.16, -cos(b), -sin(b)];
  return side === 'R' ? { ru: u, rf: f } : { lu: u, lf: f };
}
const hang = { ru: [0.2, -1, 0], rf: [0.06, -1, -0.2], lu: [-0.2, -1, 0], lf: [-0.06, -1, -0.2] };
const onHips = { ru: [0.75, -0.62, 0.2], rf: [-0.62, -0.62, -0.4], lu: [-0.75, -0.62, 0.2], lf: [0.62, -0.62, -0.4] };
const guard = { ru: [0.35, -0.85, -0.25], rf: [-0.15, 0.25, -1], lu: [-0.35, -0.85, -0.25], lf: [0.15, 0.25, -1] };
const flip = (v) => v && [-v[0], v[1], v[2]];
// the same position for the other side of the body
export function mirror(p) {
  const o = { ...p, feet: { R: flip(p.feet.L), L: flip(p.feet.R) }, twist: -(p.twist || 0), tilt: -(p.tilt || 0), ru: flip(p.lu), rf: flip(p.lf), lu: flip(p.ru), lf: flip(p.rf) };
  if (p.off) o.off = [-p.off[0], p.off[1]];
  if (p.pitch) o.pitch = { R: p.pitch.L || 0, L: p.pitch.R || 0 };
  if (p.yaw) o.yaw = { R: -(p.yaw.L || 0), L: -(p.yaw.R || 0) };
  if (p.pole) o.pole = { R: flip(p.pole.L), L: flip(p.pole.R) };
  return o;
}

// ---- a run on the spot: one foot is in the air while the other one is down
function onTheSpot(u, { up, back = 0, w = 0.085, h = 0.685, dip = 0.035, toe = 25 }) {
  const foot = (p) => { const v = fr(p); return v < 0.54 ? sin(Math.PI * v / 0.54) ** 1.25 : 0; };
  const r = foot(u), l = foot(u + 0.5);
  return {
    r, l, h: h - dip * (0.5 + 0.5 * cos(TAU * 2 * (u - 0.02))),
    feet: { R: [w, up * r, back * r], L: [-w, up * l, back * l] },
    pitch: { R: -toe * r, L: -toe * l },
  };
}
// a stretch: get in, hold with slow breaths, get out. One side, then the other.
const holdIn = (u) => ss(0, 0.16, u) * (1 - ss(0.86, 1, u));
const breath = (u) => 0.5 - 0.5 * cos(TAU * 3 * clamp((u - 0.16) / 0.7, 0, 1));
const stand = () => ({ feet: { R: [0.085, 0, 0], L: [-0.085, 0, 0] }, h: 0.692, lean: 0, ...hang });
function blend(a, b, w) {
  const o = { ...b };
  for (const k of ['h', 'lean', 'twist', 'tilt', 'hp']) o[k] = mix(a[k] || 0, b[k] || 0, w);
  for (const k of ['ru', 'rf', 'lu', 'lf']) o[k] = mixV(norm(a[k]), norm(b[k]), w);
  o.feet = { R: mixV(a.feet.R, b.feet.R, w), L: mixV(a.feet.L, b.feet.L, w) };
  o.off = mixV(a.off || [0, 0], b.off || [0, 0], w);
  o.pole = { R: mixV([0.12, 0, -1], b.pole?.R || [0.12, 0, -1], w), L: mixV([-0.12, 0, -1], b.pole?.L || [-0.12, 0, -1], w) };
  o.pitch = { R: mix(0, b.pitch?.R || 0, w), L: mix(0, b.pitch?.L || 0, w) };
  return o;
}
const stretch = (make) => (u, k) => { const p = blend(stand(), make(breath(u)), holdIn(u)); return k % 2 ? mirror(p) : p; };

// T: seconds for one rep at real speed. show: reps at real speed before anything is explained. slow: slow reps with stops.
// stops: the moments of the slow rep where the move freezes, with a few words to say. trace: the body part whose path is drawn.
// view: where to look from, relative to the player (at: [right, up, back]; az: 180 = face to face, 90 = from the player's right).
// wrong: one rep of the usual mistake, and what to say about it.
export const MOVES = {
  // ---- the last, sport-like step of a martial arts warm-up
  shadowBox: {
    view: { at: [0, 0.8, 0], d: 3.5, az: 140, el: 6 },
    T: 2.2, show: 2, reps: 8, trace: 'lHand',
    stops: [[0.2, 'Jab: front hand, straight out'], [0.38, 'Back to your cheek'], [0.6, 'Cross: turn the hip and back foot'], [0.8, 'Hands home, knees soft']],
    at(u) {
      const j = ss(0.06, 0.2, u) - ss(0.22, 0.38, u), c = ss(0.44, 0.6, u) - ss(0.62, 0.8, u), bob = 0.012 * cos(TAU * 2 * u), lean = 5 + 3 * c, tw = -26 + 12 * -j + 52 * c;
      const a = tw * D2R, turn = (q) => [q[0] * cos(a) - q[2] * -sin(a), q[1], q[0] * -sin(a) + q[2] * cos(a)]; // a point in front of the player, seen from the turned chest
      const L = reach('L', mixV([-0.13, 0.5, -0.24], turn([-0.02, 0.43, -0.58]), j), lean, [-0.45, -1, 0.1]), R = reach('R', mixV([0.11, 0.5, -0.17], turn([0.02, 0.43, -0.56]), c), lean, [0.45, -1, 0.1]);
      return { feet: { L: [-0.11, 0, -0.2], R: [0.12, 0.105 * sin((16 + 16 * c) * D2R), 0.2] }, off: [0, -0.03 * j - 0.06 * c], h: 0.63 + bob - 0.01 * c, lean, twist: tw, pitch: { R: -16 - 16 * c, L: 0 }, yaw: { L: -14, R: -38 + 30 * c }, hp: -4, more: { hy: -tw * 0.7, rfist: 1, lfist: 1 }, ...L, ...R };
    },
  },
  horseSteps: {
    view: { at: [0.1, 0.72, 0], d: 3.5, az: 165, el: 6 },
    T: 3.2, show: 1, reps: 5, slowRate: 0.6, trace: null,
    stops: [[0.2, 'Step out wide'], [0.44, 'Sit down, back straight'], [0.78, 'Stand up and step in']],
    at(u) {
      const o = ss(0.02, 0.2, u) - ss(0.8, 0.98, u), d = ss(0.18, 0.42, u) - ss(0.56, 0.78, u), air = 0.05 * (bump(0.02, 0.2, u) + bump(0.8, 0.98, u)), w = ss(0, 0.2, u) - ss(0.82, 1, u), x = mix(0.08, 0.62, o);
      return {
        feet: { R: [x, air, 0], L: [-0.08, 0, 0] }, off: [(x - 0.08) / 2 - 0.05 * bump(0, 0.24, u) - 0.05 * bump(0.76, 1, u), 0.03 * d], h: mix(mix(0.69, 0.625, o), 0.46, d), lean: 5 * d, yaw: { R: -10 * o, L: 10 * o }, pole: { R: [0.5, 0, -1], L: [-0.5, 0, -1] },
        ru: mixV(hang.ru, [0.3, -0.75, 0.6], w), rf: mixV(hang.rf, [-0.15, -0.05, -1], w), lu: mixV(hang.lu, [-0.3, -0.75, 0.6], w), lf: mixV(hang.lf, [0.15, -0.05, -1], w), more: { rfist: w, lfist: w },
      };
    },
  },
  softKicks: {
    view: { at: [0, 0.72, -0.15], d: 3.5, az: 100, el: 5 },
    T: 2.4, show: 2, reps: 10, slowRate: 0.55, trace: 'rFoot',
    stops: [[0.24, 'Knee up first'], [0.42, 'Kick low and slow, toes back'], [0.6, 'Fold the knee again'], [0.84, 'Put the foot down softly']],
    say: (k) => (k % 2 ? 'Left leg' : 'Right leg'),
    at(u, k = 0) {
      const up = ss(0.04, 0.24, u) - ss(0.6, 0.84, u), e = ss(0.25, 0.42, u) - ss(0.45, 0.6, u), on = ss(0, 0.14, u) - ss(0.8, 0.98, u);
      const knee = [0.09, 0.3, -0.16], kick = [0.085, 0.36, -0.5];
      const p = {
        feet: { R: mixV(mixV([0.09, 0, 0], knee, up), kick, e), L: [-0.09, 0, 0] }, off: [-0.05 * on, 0.02 * e], h: mix(0.69, 0.672, on), lean: -4 * e, tilt: 0, pitch: { R: 16 * e - 14 * up * (1 - e) }, yaw: { L: 22 * on },
        ...guard, more: { rc: 1, lc: 1 },
      };
      return k % 2 ? mirror(p) : p;
    },
  },
  ropeHops: {
    view: { at: [0, 0.8, 0], d: 3.7, az: 125, el: 5 },
    T: 0.6, show: 4, reps: 20, slowRate: 0.25, trace: null,
    stops: [[0.08, 'Knees soft'], [0.5, 'Up on your toes: the rope goes under']],
    at(u) {
      const c = cos(TAU * u), air = Math.max(0, -c) ** 1.1, soft = Math.max(0, c) ** 1.5; // in the air while the rope passes under the feet
      const R = reach('R', [0.3, 0.19 + 0.01 * sin(TAU * u), -0.13 + 0.01 * c], 2, [0.4, -1, 0.5]), L = reach('L', [-0.3, 0.19 + 0.01 * sin(TAU * u), -0.13 + 0.01 * c], 2, [-0.4, -1, 0.5]);
      return { feet: { R: [0.07, 0.05 * air + 0.1 * sin((10 + 22 * air) * D2R), 0], L: [-0.07, 0.05 * air + 0.1 * sin((10 + 22 * air) * D2R), 0] }, h: 0.69 - 0.045 * soft + 0.05 * air, lean: 2, hp: 2, pitch: { R: -10 - 22 * air, L: -10 - 22 * air }, yaw: { R: -4, L: 4 }, ...R, ...L, more: { rfist: 1, lfist: 1, rope: 360 * (0.5 - u), rpn: [-0.5, 0.3, 0.8], lpn: [0.5, 0.3, 0.8] } };
    },
    wrong: ['Jumping high, stiff legs, big arm circles', (p, u) => ({ ...p, h: p.h + 0.045 * Math.max(0, cos(TAU * u)) ** 1.5 + 0.1 * Math.max(0, -cos(TAU * u)), feet: { R: [0.07, 0.15 * Math.max(0, -cos(TAU * u)), 0], L: [-0.07, 0.15 * Math.max(0, -cos(TAU * u)), 0] }, pitch: { R: 0, L: 0 }, ru: [0.8, -0.6, -0.1], rf: [0.8, -0.3 + 0.3 * sin(TAU * u), -0.4], lu: [-0.8, -0.6, -0.1], lf: [-0.8, -0.3 + 0.3 * sin(TAU * u), -0.4] })],
  },

  jog: {
    view: { at: [0, 0.8, 0], d: 3.4, az: 140, el: 5 },
    T: 0.68, show: 3, reps: 12, trace: 'rFoot',
    stops: [[0.27, 'Foot up, other arm forward'], [0.77, 'Land on your toes and swap']],
    at(u) {
      const s = onTheSpot(u, { up: 0.17, back: 0.16, toe: 35 });
      return { ...s, lean: 5, twist: 5 * (s.r - s.l), ...runArm('R', s.l - s.r, 32), ...runArm('L', s.r - s.l, 32) };
    },
  },
  highKnees: {
    view: { at: [0, 0.8, 0], d: 3.4, az: 140, el: 5 },
    T: 0.74, show: 3, reps: 10, trace: 'rKn',
    stops: [[0.27, 'Knee up to hip height'], [0.77, 'Swap! Other knee up']],
    at(u) {
      const s = onTheSpot(u, { up: 0.35, back: -0.3, dip: 0.03, toe: 12 });
      return { ...s, lean: 1, twist: 6 * (s.r - s.l), ...runArm('R', s.l - s.r), ...runArm('L', s.r - s.l) };
    },
    wrong: ['Leaning back, knees low', (p) => ({ ...p, lean: -16, feet: { R: [p.feet.R[0], p.feet.R[1] * 0.42, p.feet.R[2] * 0.6], L: [p.feet.L[0], p.feet.L[1] * 0.42, p.feet.L[2] * 0.6] } })],
  },
  heelFlicks: {
    view: { at: [0, 0.8, 0], d: 3.4, az: 95, el: 5 },
    T: 0.68, show: 3, reps: 10, trace: 'rFoot',
    stops: [[0.27, 'Heel up to your bottom'], [0.77, 'Swap! Other heel']],
    at(u) {
      const s = onTheSpot(u, { up: 0.43, back: 0.29, dip: 0.03, toe: 62 });
      return { ...s, lean: 7, twist: 4 * (s.r - s.l), ...runArm('R', s.l - s.r, 30), ...runArm('L', s.r - s.l, 30) };
    },
  },
  jacks: {
    view: { at: [0, 0.86, 0], d: 3.5, az: 180, el: 3 },
    T: 0.9, show: 3, reps: 10, trace: 'rHand',
    stops: [[0.02, 'Feet together, arms down'], [0.5, 'Jump! Feet wide, arms up, knees soft']],
    at(u) {
      const e = 0.5 - 0.5 * cos(TAU * u), air = Math.abs(sin(TAU * u)) ** 1.4, soft = cos(TAU * u) ** 2;
      const up = ss(0.02, 0.98, e), th = mix(8, 142, up) * D2R, el = mix(4, 192, ss(0.06, 1, e)) * D2R; // elbows stay soft: hands meet above the head
      return {
        feet: { R: [mix(0.07, 0.33, e), 0.075 * air, 0], L: [-mix(0.07, 0.33, e), 0.075 * air, 0] }, h: mix(0.69, 0.635, e) + 0.07 * air - 0.05 * soft,
        pitch: { R: -24 * air, L: -24 * air }, yaw: { R: -12 * e, L: 12 * e }, lean: 4 * soft,
        ru: [sin(th), -cos(th), -0.1], rf: [sin(el), -cos(el), -0.16], lu: [-sin(th), -cos(th), -0.1], lf: [-sin(el), -cos(el), -0.16],
      };
    },
    wrong: ['Stiff legs, arms only halfway', (p, u) => {
      const e = 0.5 - 0.5 * cos(TAU * u), th = mix(10, 72, e) * D2R, a = [sin(th), -cos(th), 0];
      return { ...p, h: p.h + 0.05, lean: 0, pitch: { R: 0, L: 0 }, ru: a, rf: a, lu: flip(a), lf: flip(a) };
    }],
  },
  sideShuffle: {
    view: { at: [0.55, 0.7, 0], d: 4.3, az: 0, el: 14 },
    T: 2.9, show: 1, reps: 4, trace: 'rFoot',
    stops: [[0.083, 'RIGHT foot steps out to the side'], [0.165, 'LEFT foot closes up, then RIGHT again'], [0.58, 'Back again: now the LEFT foot goes first']],
    at(u) {
      const N = 3, st = 0.38, go = u < 0.5, q = (go ? u * 2 : (u - 0.5) * 2) * N, i = Math.min(N - 1, Math.floor(q)), v = q - i;
      const a = st * (i + ss(0.02, 0.5, v)), b = st * (i + ss(0.5, 0.98, v)), ua = bump(0.02, 0.5, v), ub = bump(0.5, 0.98, v);
      const W = 0.17, X = st * N; // the lead foot goes first, the other one closes up behind it
      const R = go ? [W + a, 0.045 * ua, 0] : [W + X - b, 0.045 * ub, 0], L = go ? [-W + b, 0.045 * ub, 0] : [-W + X - a, 0.045 * ua, 0];
      return { feet: { R, L }, off: [(R[0] + L[0]) / 2, 0], h: 0.575 + 0.012 * sin(TAU * v), lean: 14, hp: 8, ...guard, yaw: { R: -14, L: 14 } };
    },
  },
  fastFeet: {
    view: { at: [0, 0.68, 0], d: 3.1, az: 160, el: 5 },
    T: 0.3, show: 6, reps: 24, slow: 2, slowRate: 0.22, trace: null,
    stops: [[0.27, 'Tiny steps, heels off the floor']],
    at(u) {
      const s = onTheSpot(u, { up: 0.07, back: 0.02, w: 0.16, h: 0.615, dip: 0.012, toe: 10 });
      return { ...s, feet: { R: [0.16, s.feet.R[1] + 0.03, s.feet.R[2]], L: [-0.16, s.feet.L[1] + 0.03, s.feet.L[2]] }, pitch: { R: -16, L: -16 }, lean: 14, hp: 8, ...runArm('R', 0.5 * (s.l - s.r) + 0.3, 30), ...runArm('L', 0.5 * (s.r - s.l) + 0.3, 30), yaw: { R: -8, L: 8 } };
    },
  },
  armCircles: {
    view: { at: [0, 0.9, 0], d: 3.5, az: 125, el: 4 },
    T: 1.9, show: 1, reps: 8, trace: 'rHand',
    stops: [[0.25, 'Arms forward'], [0.5, 'Up, past your ears'], [0.75, 'Open out behind you']],
    say: (k, n) => (k >= n / 2 ? 'Now backwards' : 'Forwards'),
    at(u, k = 0, n = 8) {
      const a = TAU * (k >= n / 2 ? 1 - u : u), out = 0.16 + 0.42 * Math.max(0, -sin(a)) + 0.06 * Math.abs(cos(a));
      const d = (sd, lag) => [sd * out, -cos(a - lag), -sin(a - lag)];
      return { feet: { R: [0.13, 0, 0], L: [-0.13, 0, 0] }, h: 0.672 - 0.012 * cos(TAU * u), lean: 2 - 3 * sin(a), ru: d(1, 0), rf: d(1, 0.1), lu: d(-1, 0), lf: d(-1, 0.1) };
    },
  },
  crossSwings: {
    view: { at: [0, 0.95, 0], d: 3.0, az: 180, el: 8 },
    T: 1.5, show: 2, reps: 8, trace: 'rHand',
    stops: [[0.02, 'Open wide'], [0.5, 'Cross over and hug']],
    at(u, k = 0) {
      const e = ss(0, 1, 0.5 - 0.5 * cos(TAU * u)), top = (k % 2 ? 1 : -1) * 0.11;
      const way = (sd, deg, y) => [sd * cos(deg * D2R), y, -sin(deg * D2R)]; // 0 = straight out to the side, 90 = straight ahead
      const arm = (sd, y) => [way(sd, mix(-16, 72, e), y * 0.6 * e), way(sd, mix(-8, 162, e), y * e)];
      const r = arm(1, top), l = arm(-1, -top);
      return { feet: { R: [0.13, 0, 0], L: [-0.13, 0, 0] }, h: 0.672 - 0.012 * e, lean: 4 * e - 3, ru: r[0], rf: r[1], lu: l[0], lf: l[1] };
    },
  },
  wristCircles: {
    view: { at: [0.1, 1.0, -0.2], d: 2.5, az: 205, el: 8 },
    T: 1.1, show: 2, reps: 10, racket: true, trace: 'racket',
    stops: [[0.25, 'Only the wrist moves'], [0.75, 'The elbow stays still']],
    say: (k, n) => (k >= n / 2 ? 'Other way round' : 'One way round'),
    at(u, k = 0, n = 10) {
      const a = TAU * (k >= n / 2 ? 1 - u : u), rr = norm([0.62 * sin(a), 0.5 + 0.62 * cos(a), -0.85]);
      return { feet: { R: [0.13, 0, 0], L: [-0.13, 0, 0] }, h: 0.68, lean: 2, ru: [0.3, -0.8, -0.4], rf: [0.05, 0.12, -1], lu: onHips.lu, lf: onHips.lf, rr, rn: [0, -rr[2], rr[1]] };
    },
  },
  twists: {
    view: { at: [0, 0.85, 0], d: 3.3, az: 180, el: 12 },
    T: 1.9, show: 1, reps: 8, trace: 'rHand',
    stops: [[0.25, 'Turn your chest to one side'], [0.75, 'And the other. Hips stay still']],
    at(u) {
      const a = sin(TAU * u), lag = sin(TAU * (u - 0.05));
      return {
        feet: { R: [0.17, 0, 0], L: [-0.17, 0, 0] }, h: 0.655, twist: 48 * a, yaw: { R: -8, L: 8 }, lean: 2,
        ru: [0.95, -0.12, -0.2 + 0.18 * lag], rf: [0.1, 0.05, -1], lu: [-0.95, -0.12, -0.2 - 0.18 * lag], lf: [-0.1, 0.05, -1],
      };
    },
  },
  lunges: {
    view: { at: [0, 0.72, -0.2], d: 3.3, az: 105, el: 5 },
    T: 2.1, show: 2, reps: 6, slowRate: 0.55, trace: 'rKn',
    stops: [[0.3, 'Big step forward'], [0.54, 'Sink down: knee over the ankle']],
    say: (k) => (k % 2 ? 'Left leg' : 'Right leg'),
    at(u, k = 0) {
      const go = ss(0.03, 0.32, u), home = ss(0.66, 0.97, u), f = go - home, d = ss(0.2, 0.5, u) - ss(0.58, 0.82, u);
      const air = 0.08 * bump(0.03, 0.32, u) + 0.07 * bump(0.66, 0.97, u), heel = ss(0.25, 0.5, u) - ss(0.6, 0.85, u), w = ss(0, 0.2, u) - ss(0.85, 1, u);
      const p = {
        feet: { R: [0.09, air, -0.62 * f], L: [-0.09, 0.085 * heel, -0.035 * heel] }, off: [0, -0.3 * f], h: mix(mix(0.69, 0.635, f), 0.43, d),
        pitch: { R: 14 * bump(0.1, 0.34, u) - 10 * bump(0.66, 0.97, u), L: -42 * heel }, lean: 5 * d,
        ru: mixV(hang.ru, onHips.ru, w), rf: mixV(hang.rf, onHips.rf, w), lu: mixV(hang.lu, onHips.lu, w), lf: mixV(hang.lf, onHips.lf, w),
      };
      return k % 2 ? mirror(p) : p;
    },
    wrong: ['Step too short: the knee goes past the toes', (p) => ({ ...p, lean: (p.lean || 0) * 5, feet: { R: [p.feet.R[0], p.feet.R[1], p.feet.R[2] * 0.5], L: p.feet.L }, off: [0, p.off[1] * 0.95], h: p.h + 0.02 })],
  },

  // ---- stretches: held, one side and then the other
  quad: {
    view: { at: [0, 0.8, 0], d: 3.3, az: 120, el: 5 },
    T: 6, show: 0, reps: 2, slow: 0, hold: true, side: ['Right thigh', 'Left thigh'], words: 'Stand tall, knees together',
    at: stretch((b) => {
      const ank = [0.105, 0.6 + 0.012 * b, 0.135], h = 0.692;
      return { feet: { R: ank, L: [-0.05, 0, 0] }, h, lean: 1, pole: { R: [0, -1, -0.1] }, pitch: { R: -95 }, lu: [-0.95, -0.1, -0.2], lf: [-0.95, 0.12, -0.3], ...reach('R', [0.14, ank[1] + 0.05 - h, 0.16], 1, [0.6, 0, 0.8]) };
    }),
  },
  hamstring: {
    view: { at: [0, 0.7, 0], d: 3.2, az: 100, el: 5 },
    T: 6, show: 0, reps: 2, slow: 0, hold: true, side: ['Back of right leg', 'Back of left leg'], words: 'Front leg straight, toes up, bow forward',
    at: stretch((b) => {
      const lean = 44 + 5 * b;
      return { feet: { R: [0.085, 0.01, -0.3], L: [-0.085, 0, 0.04] }, off: [0, 0.1], h: 0.585, lean, hp: 12, pitch: { R: 32 }, ...reach('R', [0.11, -0.16, -0.21], lean), ...reach('L', [-0.06, -0.06, -0.2], lean) };
    }),
  },
  calf: {
    view: { at: [0, 0.7, 0], d: 3.2, az: 90, el: 5 },
    T: 6, show: 0, reps: 2, slow: 0, hold: true, side: ['Right calf', 'Left calf'], words: 'Back heel flat on the floor, front knee bent',
    at: stretch((b) => ({ feet: { R: [0.085, 0, 0.3], L: [-0.085, 0, -0.27] }, off: [0, -0.1 - 0.02 * b], h: 0.545, lean: 16, hp: 6, ...reach('R', [0.02, -0.03, -0.3], 16), ...reach('L', [-0.1, -0.03, -0.31], 16) })),
  },
  shoulder: {
    view: { at: [0, 0.95, 0], d: 2.7, az: 180, el: 6 },
    T: 6, show: 0, reps: 2, slow: 0, hold: true, side: ['Right shoulder', 'Left shoulder'], words: 'Arm across your chest, hug it in',
    at: stretch((b) => ({ feet: { R: [0.11, 0, 0], L: [-0.11, 0, 0] }, h: 0.685, ru: [-0.72, -0.06, -0.72 + 0.06 * b], rf: [-1, 0.02, -0.12], ...reach('L', [-0.05, 0.42, -0.26 + 0.02 * b], 0, [-0.7, -0.7, -0.2]) })),
  },
  triceps: {
    view: { at: [0, 1.0, 0], d: 2.8, az: 180, el: 4 },
    T: 6, show: 0, reps: 2, slow: 0, hold: true, side: ['Back of right arm', 'Back of left arm'], words: 'Elbow to the sky, hand down your back',
    at: stretch((b) => ({ feet: { R: [0.11, 0, 0], L: [-0.11, 0, 0] }, h: 0.685, tilt: -3 - 2 * b, ru: [0.12 - 0.05 * b, 1, 0.12], rf: [-0.32, -0.82, 0.55], lu: [-0.6, 0.75, 0.2], lf: [0.95, 0.42, 0.06] })),
  },
  // ---- more moves for the other coaches
  squats: {
    view: { at: [0, 0.7, 0], d: 3.3, az: 130, el: 6 },
    T: 2.4, show: 1, reps: 8, slowRate: 0.6, trace: null,
    stops: [[0.24, 'Sit back, as if onto a chair'], [0.5, 'Knees over the toes, heels down']],
    at(u) {
      const e = ss(0, 0.45, u) - ss(0.55, 1, u);
      return {
        feet: { R: [0.15, 0, 0], L: [-0.15, 0, 0] }, off: [0, 0.13 * e], h: mix(0.682, 0.415, e), lean: 30 * e, hp: 14 * e, yaw: { R: -16, L: 16 }, pole: { R: [0.4, 0, -1], L: [-0.4, 0, -1] },
        ru: mixV(hang.ru, [0.12, -0.35, -1], e), rf: mixV(hang.rf, [-0.05, 0.1, -1], e), lu: mixV(hang.lu, [-0.12, -0.35, -1], e), lf: mixV(hang.lf, [0.05, 0.1, -1], e),
      };
    },
    wrong: ['Knees fall in, chest drops down', (p) => ({ ...p, lean: p.lean * 1.9, pole: { R: [-0.45, 0, -1], L: [0.45, 0, -1] } })],
  },
  legSwings: {
    view: { at: [0, 0.75, 0], d: 3.5, az: 105, el: 5 },
    T: 1.5, show: 2, reps: 8, trace: 'rFoot',
    stops: [[0.25, 'Swing forward, leg long'], [0.75, 'And back, body still']],
    say: (k, n) => (k >= n / 2 ? 'Left leg' : 'Right leg'),
    at(u, k = 0, n = 8) {
      const a = (8 * Math.abs(sin(TAU * u)) + 36 * sin(TAU * u)) * D2R, L = 0.632, h = 0.692, arm = 0.12 * sin(TAU * u);
      const p = {
        feet: { R: [0.085, L * (1 - cos(a)) + 0.02 * sin(TAU * u) ** 2, -L * sin(a)], L: [-0.085, 0, 0] }, h, lean: -3 * sin(TAU * u), pitch: { R: 10 * sin(TAU * u) },
        ru: [0.9, -0.42, arm], rf: [0.9, -0.2, arm - 0.1], lu: [-0.9, -0.42, -arm], lf: [-0.9, -0.2, -arm - 0.1],
      };
      return k >= n / 2 ? mirror(p) : p;
    },
  },
  sideLunges: {
    view: { at: [0.25, 0.7, 0], d: 3.6, az: 180, el: 6 },
    T: 2.3, show: 2, reps: 6, slowRate: 0.55, trace: 'rFoot',
    stops: [[0.3, 'Wide step to the side'], [0.52, 'Bend that knee, other leg straight']],
    say: (k) => (k % 2 ? 'To the left' : 'To the right'),
    at(u, k = 0) {
      const f = ss(0.03, 0.32, u) - ss(0.68, 0.97, u), d = ss(0.2, 0.48, u) - ss(0.58, 0.82, u), air = 0.07 * bump(0.03, 0.32, u) + 0.06 * bump(0.68, 0.97, u), w = ss(0, 0.3, u) - ss(0.7, 1, u);
      const p = {
        feet: { R: [0.09 + 0.55 * f, air, 0], L: [-0.09, 0, 0] }, off: [mix(0.27 * f, 0.4, d), 0.07 * d], h: mix(0.69 - 0.05 * f, 0.475, d), lean: 22 * d, hp: 10 * d, yaw: { R: -18 * f, L: 4 * f }, pole: { R: [mix(0.12, 0.45, d), 0, -1], L: [-0.12, 0, -1] },
        ru: mixV(hang.ru, guard.ru, w), rf: mixV(hang.rf, guard.rf, w), lu: mixV(hang.lu, guard.lu, w), lf: mixV(hang.lf, guard.lf, w),
      };
      return k % 2 ? mirror(p) : p;
    },
  },
  calfRaises: {
    view: { at: [0, 0.7, 0], d: 3.3, az: 120, el: 4 },
    T: 1.9, show: 2, reps: 10, trace: null,
    stops: [[0.45, 'Up high on your toes'], [0.8, 'Lower your heels slowly']],
    at(u) {
      const e = ss(0, 0.35, u) - ss(0.5, 1, u);
      return { feet: { R: [0.085, 0.085 * e, -0.02 * e], L: [-0.085, 0.085 * e, -0.02 * e] }, h: 0.69 + 0.085 * e, pitch: { R: -42 * e, L: -42 * e }, off: [0, -0.02 * e], ...onHips };
    },
  },
  sideBends: {
    T: 6, show: 0, reps: 2, slow: 0, hold: true, side: ['Right side', 'Left side'], words: 'Reach up and over, do not lean forward',
    view: { at: [0, 0.9, 0], d: 3.1, az: 180, el: 5 },
    at: stretch((b) => ({ feet: { R: [0.16, 0, 0], L: [-0.16, 0, 0] }, off: [0.04, 0], h: 0.665, tilt: -21 - 3 * b, ru: [0.22, 1, 0], rf: [-0.5, 0.85, -0.05], lu: onHips.lu, lf: onHips.lf })),
  },
  toeTouch: {
    T: 6, show: 0, reps: 2, slow: 0, hold: true, side: ['First time', 'Once more'], words: 'Bend from the hips, soft knees',
    view: { at: [0, 0.7, 0], d: 3.2, az: 100, el: 5 },
    at: stretch((b) => { const lean = 84 + 6 * b; return { feet: { R: [0.085, 0, 0], L: [-0.085, 0, 0] }, off: [0, 0.1], h: 0.665, lean, hp: 8, ...reach('R', [0.1, -0.4 - 0.03 * b, -0.36], lean, [0.6, 0, 0.3]), ...reach('L', [-0.1, -0.4 - 0.03 * b, -0.36], lean, [-0.6, 0, 0.3]) }; }),
  },
  hipLunge: {
    T: 6, show: 0, reps: 2, slow: 0, hold: true, side: ['Right hip', 'Left hip'], words: 'Long step, hips sink, chest tall',
    view: { at: [0, 0.6, 0], d: 3.3, az: 95, el: 5 },
    at: stretch((b) => ({ feet: { R: [0.085, 0.085, 0.44], L: [-0.085, 0, -0.34] }, off: [0, -0.06], h: 0.43 - 0.015 * b, lean: 4, pitch: { R: -42 }, ...reach('R', [0.0, 0.02, -0.28], 4), ...reach('L', [-0.1, 0.02, -0.29], 4) })),
  },
  oneLeg: {
    T: 6, show: 0, reps: 2, slow: 0, hold: true, side: ['On your left leg', 'On your right leg'], words: 'Look at one spot, arms wide',
    view: { at: [0, 0.8, 0], d: 3.3, az: 150, el: 5 },
    at: stretch((b) => ({ feet: { R: [0.08, 0.32, -0.22], L: [-0.03, 0, 0] }, h: 0.69, tilt: 2 - 4 * b, ru: [1, -0.15 + 0.08 * b, 0], rf: [1, 0.05, -0.1], lu: [-1, -0.05 - 0.08 * b, 0], lf: [-1, 0.05, -0.1] })),
  },
};

// The pose keys of a position. `lift` puts the hips at exactly the height the move asks for (the rig itself stands the lower foot on
// the floor). over: how far a planted foot was out of reach (0 when the move is possible).
export function toPose(p) {
  const B = BODY, off = p.off || [0, 0], out = { lean: p.lean || 0, twist: p.twist || 0, tilt: p.tilt || 0, hp: p.hp || 0, ru: p.ru, rf: p.rf, lu: p.lu, lf: p.lf };
  if (p.rr) { out.rr = p.rr; out.rn = p.rn; }
  if (p.more) Object.assign(out, p.more); // anything else this coach's own player knows (hand shape, the turn of a skipping rope)
  let low = 1e9, over = 0;
  for (const f of ['R', 'L']) {
    const sd = f === 'R' ? 1 : -1, t = p.feet[f];
    const r = bones([sd * B.hipW, 0, 0], [t[0] - off[0], t[1] + B.sole - p.h, t[2] - off[1]], B.thigh, B.shin, (p.pole && p.pole[f]) || [sd * 0.12, 0, -1]);
    out[f === 'R' ? 'rth' : 'lth'] = r.first; out[f === 'R' ? 'rsh' : 'lsh'] = r.second;
    low = Math.min(low, r.end[1]);
    if (t[1] < 0.005) over = Math.max(over, r.over);
  }
  out.lift = p.h + low - B.sole;
  out.rfy = p.yaw?.R || 0; out.lfy = p.yaw?.L || 0;
  return { pose: out, off, pitch: { R: p.pitch?.R || 0, L: p.pitch?.L || 0 }, over };
}
export const sampleMove = (m, u, k = 0, n = m.reps, wrong = false) => {
  const p = m.at(u, k, n);
  return toPose(wrong && m.wrong ? m.wrong[1](p, u) : p);
};

// The clock of a slow rep: it eases into each stop and rests there, so there is time to look and copy.
export function slowClock(m) {
  const rate = m.slowRate || 0.42, rest = m.rest ?? 0.8, pts = [0, ...(m.stops || []).map((s) => s[0]), 1];
  const segs = []; let t = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const len = Math.max(0.05, (pts[i + 1] - pts[i]) * m.T / rate);
    segs.push({ t, len, a: pts[i], b: pts[i + 1] }); t += len;
    if (i + 2 < pts.length) { segs.push({ t, len: rest, a: pts[i + 1], b: pts[i + 1], stop: i }); t += rest; }
  }
  return { len: t, at(x) {
    const s = segs.find((g) => x < g.t + g.len) || segs[segs.length - 1], v = clamp((x - s.t) / s.len, 0, 1);
    const near = segs.filter((g) => g.stop !== undefined && x >= g.t - 0.35).pop();
    return { u: s.a + (s.b - s.a) * (0.3 * v + 0.7 * v * v * (3 - 2 * v)), cue: near ? m.stops[near.stop][1] : '' };
  } };
}
// The whole demonstration of a move: a few reps at real speed, slow reps to look at, one rep of the usual mistake, then the reps to do together.
export function planMove(m, reps = m.reps) {
  const segs = [], sc = slowClock(m); let t = 0;
  const add = (kind, k, len) => { segs.push({ kind, k, t, len }); t += len; };
  for (let k = 0; k < (m.show ?? 2); k++) add('show', k, m.T);
  const slow = t;
  for (let k = 0; k < (m.slow ?? 1); k++) add('slow', k, sc.len);
  if (m.wrong) add('wrong', 0, sc.len);
  if (segs.length) add('still', 0, 0.5);
  const go = t;
  for (let k = 0; k < reps; k++) add(m.hold ? 'hold' : 'go', k, m.T);
  return { m, reps, segs, slow, go, len: t, at(x) {
    const s = segs.find((g) => x < g.t + g.len) || segs[segs.length - 1], v = clamp((x - s.t) / s.len, 0, 1);
    if (s.kind === 'still') return { kind: 'still', k: 0, u: 0, cue: '' };
    if (s.kind === 'slow' || s.kind === 'wrong') { const q = sc.at(x - s.t); return { kind: s.kind, k: s.k, u: q.u, cue: s.kind === 'wrong' ? m.wrong[0] : q.cue }; }
    return { kind: s.kind, k: s.k, u: v, cue: s.kind === 'show' ? '' : m.hold ? m.words : m.say ? m.say(s.k, reps) : '' };
  } };
}
