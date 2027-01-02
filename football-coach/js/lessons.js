// 3D lessons. Each lesson is a short animation made of steps. Pitch coordinates (metres):
// x across (the near player's right is +x), z along the pitch, the halfway line at z = 0. Players start facing -z (face 0); face 180 looks the other way.
// A = you (the child, right-footed, red), A2 = team-mate, B / B2 = opponents (blue / purple), P = parent, K = keeper.
// Ball flights (step.ball): from/to are [x, y, z] or 'A.rfoot' / 'A.lfoot' / 'A.hands' / 'A.rhand' / 'A.head' (a point on that player at that moment).
// apex = height of a lofted arc, bounces = number of bounces, ease < 1 = fast then slowing (a rolling ball), t = seconds after the step starts.
// venue: 'small' (small-sided pitch, default), 'full' (full-size pitch) or 'yard' (apartment yard); a step can switch the venue.

const kid = (label, shirt, extra = {}) => ({ label, shirt, shorts: '#1c2e4a', hair: '#2b1d14', ...extra });
const ACT = {
  A: kid('You', '#e8412c', { band: '#ffffff', shorts: '#ffffff' }),
  A2: kid('Team-mate', '#e8412c', { hair: '#3a2416', ponytail: true, skin: '#c98d5f', shorts: '#ffffff', labelBg: 'rgba(232,65,44,.9)' }),
  A3: kid('Team-mate', '#e8412c', { hair: '#111', skin: '#b9774e', shorts: '#ffffff', labelBg: 'rgba(232,65,44,.9)' }),
  B: kid('Defender', '#2b5fd6', { skin: '#efc29b', hair: '#1c1c1c', labelBg: 'rgba(43,95,214,.9)' }),
  B2: kid('Defender', '#2b5fd6', { skin: '#b9774e', hair: '#111', ponytail: true, labelBg: 'rgba(43,95,214,.9)' }),
  B3: kid('Defender', '#2b5fd6', { skin: '#d9a77a', hair: '#5a3a1c', labelBg: 'rgba(43,95,214,.9)' }),
  K: kid('Keeper', '#f2b705', { gloves: '#3fb34f', shorts: '#2a2a2a', sock: '#2a2a2a', hair: '#3a2416', labelBg: 'rgba(160,120,0,.92)' }),
  P: { label: 'Parent', shirt: '#2f7f4f', shorts: '#3b3b3b', hair: '#3a2a1c', scale: 1.2, skin: '#d99d6d', labelBg: 'rgba(47,111,79,.92)' },
};
const pick = (...ids) => Object.fromEntries(ids.map((i) => (Array.isArray(i) ? [i[0], { ...ACT[i[0]], ...i[1] }] : [i, ACT[i]])));

const R = 0.11;                                    // ball radius: the height of a ball on the ground
const g = (x, z) => [x, R, z];                     // a spot on the ground
const s = (x, z, pose, face = 0) => ({ x, z, pose, face });
const back = (x, z, pose) => ({ x, z, pose, face: 180 });   // facing the other way (towards +z)
const fc = (dx, dz) => (Math.atan2(-dx, -dz) * 180) / Math.PI;   // the facing angle for walking in direction (dx, dz)
const smooth = (u) => u * u * (3 - 2 * u);
// a run of small touches as the player dribbles from (x0,z0) to (x1,z1) over `dur` seconds, with the ball a little ahead
function touches(x0, z0, x1, z1, dur, n, lead = 0.5) {
  const L = Math.hypot(x1 - x0, z1 - z0) || 1, dx = (x1 - x0) / L, dz = (z1 - z0) / L;
  const at = (t) => { const e = smooth(Math.min(1, t / dur)); return [x0 + (x1 - x0) * e + dx * lead, R, z0 + (z1 - z0) * e + dz * lead]; };
  const out = [];
  for (let i = 0; i < n; i++) { const t0 = (i * dur) / n; out.push({ t: t0, from: at(t0), to: at(Math.min(dur, t0 + dur / n)), len: dur / n, trail: false }); }
  out[out.length - 1].trail = undefined;
  return out;
}
// one dribbling step: the player runs from `from` to `to` and touches the ball n times
const dribStep = (o) => {
  const [x0, z0] = o.from, [x1, z1] = o.to;
  const face = o.face ?? fc(x1 - x0, z1 - z0);
  return { cap: o.cap, txt: o.txt, dur: o.dur ?? 1.8, hold: o.hold ?? 0.9, cam: o.cam, marks: o.marks, venue: o.venue,
    A: { x: x1, z: z1, pose: o.pose || 'dribbleTouch', face }, ball: touches(x0, z0, x1, z1, o.dur ?? 1.8, o.n ?? 4, o.lead ?? 0.5) };
};
const lab = (text, x, y, z, sz = 0.42, extra = {}) => ({ t: 'label', text, x, y, z, s: sz, ...extra });
const C = { out: '#ff5a36', good: '#1fa64a', blue: '#2b6cb0', gold: '#ffd23f', purple: '#8e5bd6', white: '#ffffff' };
const cone = (x, z, c = '#ff7a1a') => ({ t: 'cone', x, z, c });
const goal = (x, z, face = 180, w = 4, h = 1.9, d = 1.2) => ({ t: 'goal', x, z, face, w, h, d });
// a numbered footprint drawn by hand (for small steps the automatic footprints skip): blue = right foot, orange = left foot
const foot = (n, right, x, z) => [{ t: 'disc', x, z, r: 0.1, c: right ? '#2f7de1' : '#f08a24', o: 0.9 }, lab(String(n), x, 0.42, z, 0.3, { bg: right ? 'rgba(30,90,170,.92)' : 'rgba(190,100,20,.92)' })];
// a ladder of n squares (0.55 m each, 0.6 m wide) starting just in front of z0
const ladder = (z0, n) => {
  const out = [];
  for (let q = 0; q <= n; q++) { const z = z0 - 0.55 * q - 0.275; out.push({ t: 'zone', x0: -0.3, z0: z - 0.025, x1: 0.3, z1: z + 0.025, c: '#ffd23f', o: 0.95 }); }
  for (const x of [-0.3, 0.3]) out.push({ t: 'zone', x0: x - 0.025, z0: z0 - 0.55 * n - 0.3, x1: x + 0.025, z1: z0 - 0.25, c: '#ffd23f', o: 0.95 });
  return out;
};
const camA = (x, z, az = 25, d = 6, el = 14, y = 0.8) => ({ at: [x, y, z], d, az, el });

export const LESSONS = [
  // ------------------------------------------------------------------ PITCH
  {
    id: 'pitch', title: 'Meet the pitch', venue: 'full', cam: { at: [0, 0, 0], d: 125, az: 0, el: 58 },
    blurb: 'The lines, the goals and the areas, on a full pitch and on a small one.',
    actors: pick('A'),
    init: { A: s(0, 44, 'relaxed'), ball: null },
    steps: [
      { footprints: false, cap: 'A full-size pitch', txt: 'A full pitch is about 100 m long and 64 m wide. Children play on smaller pitches.', dur: 0.8, hold: 3.0,
        marks: [
          { t: 'arrow', pts: [[-40, 52.5], [-40, -52.5]], c: C.blue, w: 0.9, y: 0.3, label: '~100 m long', ls: 4.5, ly: 3 },
          { t: 'arrow', pts: [[-34, 58], [34, 58]], c: C.blue, w: 0.9, y: 0.3, label: '~64 m wide', ls: 4.5, ly: 3 },
        ] },
      { footprints: false, cap: 'Touchlines and goal lines', txt: 'The long lines are the touchlines. The short end lines are the goal lines. The ball is out when the WHOLE ball crosses.', dur: 0.8, hold: 3.2,
        marks: [
          { t: 'zone', x0: -34.4, z0: -52.5, x1: -33.6, z1: 52.5, c: C.gold, o: 0.95 }, { t: 'zone', x0: 33.6, z0: -52.5, x1: 34.4, z1: 52.5, c: C.gold, o: 0.95 },
          { t: 'zone', x0: -34, z0: -52.9, x1: 34, z1: -52.1, c: C.out, o: 0.95 }, { t: 'zone', x0: -34, z0: 52.1, x1: 34, z1: 52.9, c: C.out, o: 0.95 },
          lab('Touchline', -34, 1.5, 0, 4), lab('Goal line', 0, 1.5, -54, 4, { bg: 'rgba(200,60,30,.9)' }),
        ] },
      { footprints: false, cap: 'Halfway line and centre circle', txt: 'The game starts in the middle with a kick-off. The other team stays outside the circle until the ball is kicked.', dur: 0.8, hold: 3.2,
        cam: { at: [0, 0, 0], d: 55, az: 0, el: 55 },
        marks: [{ t: 'disc', x: 0, z: 0, r: 9.15, c: C.gold, o: 0.3, label: 'Centre circle', ls: 2.4, ly: 1 }, { t: 'zone', x0: -34, z0: -0.4, x1: 34, z1: 0.4, c: C.out, o: 0.9 }] },
      { footprints: false, cap: 'Penalty area and goal area', txt: 'At each end: the big box is the penalty area and the small box is the goal area. The goalkeeper can use hands inside the penalty area.', dur: 0.8, hold: 3.4,
        cam: { at: [0, 0, 42], d: 50, az: 0, el: 52 },
        marks: [
          { t: 'zone', x0: -20.16, z0: 36, x1: 20.16, z1: 52.5, c: C.blue, o: 0.28, label: 'Penalty area', ls: 2.6 },
          { t: 'zone', x0: -9.16, z0: 47, x1: 9.16, z1: 52.5, c: C.gold, o: 0.55, label: 'Goal area', ls: 2.2 },
          { t: 'disc', x: 0, z: 41.5, r: 0.9, c: C.out, o: 0.9, label: 'Penalty spot (11 m)', ls: 1.8, ly: 2 },
        ] },
      { footprints: false, cap: 'The goal', txt: 'A full goal is 7.32 m wide and 2.44 m high. Kids play with smaller goals.', dur: 0.9, hold: 3.0,
        A: s(3.5, 49, 'point', 160), cam: { at: [0, 1, 50.5], d: 17, az: 15, el: 14 },
        marks: [lab('7.32 m wide', 0, 3.6, 52.5, 1.0), lab('2.44 m high', -4.2, 1.2, 52.5, 0.9)] },
      { footprints: false, cap: 'A small pitch for kids', txt: 'Small-sided games use a small pitch (here about 32 m by 20 m) and small goals. Everyone gets more touches.', venue: 'small', dur: 0.9, hold: 3.2,
        A: s(0, 6, 'relaxed'), cam: { at: [0, 0, 0], d: 32, az: 0, el: 62 },
        marks: [lab('Small-sided pitch', 0, 0.8, -5, 1.0), { t: 'disc', x: 0, z: 0, r: 2.5, c: C.gold, o: 0.25 }] },
    ],
  },

  // ------------------------------------------------------------------ READY
  {
    id: 'ready', title: 'Ready position, split step and first steps', cam: camA(0, 3.4, 110, 5.2, 10),   // side-front: the knee bend shows
    blurb: 'Bend the knees, split step, then take your first steps: step 1, step 2, stop. Shown for a right-footed player. Left-footed? Swap every RIGHT and LEFT foot.',
    actors: pick('A'),
    init: { A: s(0, 3.6, 'relaxed'), ball: null },
    steps: [
      { cap: 'Stand tall and calm', txt: 'Start relaxed, feet about shoulder-width apart. Blue footprints are the RIGHT foot, orange the LEFT foot, and the numbers are the order of your steps.', dur: 0.8, hold: 2.4, A: { pose: 'relaxed' } },
      { cap: 'Bend your knees', txt: 'Bend your knees, like sitting back on a low chair. Lean a little forward so your weight is on the balls of your feet, not your heels.', dur: 1.0, hold: 3.0, A: { pose: 'bend' },
        marks: [lab('Bend your knees', 1.0, 0.45, 3.6, 0.4), lab('Weight on the toes', 1.0, 0.1, 3.8, 0.4)] },
      { cap: 'The ready position', txt: 'Rise a little, so the knees stay soft, feet wide, head up, loose arms out for balance. This is the position to wait in.', dur: 0.8, hold: 2.8, A: { pose: 'ready' }, cam: camA(0, 3.6, 175, 5.5, 10),
        marks: [lab('Head up', 0, 2.0, 3.6, 0.45)] },
      { cap: 'Split step', txt: 'Just as the ball is played, do a tiny hop. Land on both feet at the same time, feet wide, knees bent. Now you can push off in any direction.', foot: { f: 'B', say: 'tiny hop, land together' }, hold: 2.4, A: { pose: 'ready', jump: { h: 0.05, air: 'splitStep', pose: 'ready', loadTime: 0.16, rise: 0.18 } }, cam: camA(0, 3.6, 40, 5, 8, 0.6),
        marks: [lab('Tiny hop', 0.9, 0.5, 3.6, 0.3)] },
      { cap: 'First steps: step 1, step 2', txt: 'Go forward! Step 1: push off and step with the RIGHT foot. Step 2: LEFT foot. Step 3: RIGHT foot again. Step 4: LEFT foot. Step 5: the RIGHT foot comes level. Short, quick steps, knees bent, head up.', foot: [{ f: 'R', n: 1, say: 'push off, step', u: .33 }, { f: 'L', n: 2, say: 'short and quick', u: .5 }, { f: 'R', n: 3, say: 'again', u: .67 }, { f: 'L', n: 4, say: 'again' }, { f: 'R', n: 5, say: 'level, ready' }], dur: 5, hold: 1.6, A: { x: 0, z: 2.0, pose: 'ready' }, cam: camA(0, 2.8, 60, 6.5, 12) },
      { cap: 'Side step', txt: 'Step to the side: Step 1: the RIGHT foot steps out. Step 2: the LEFT foot follows until the feet are shoulder-width again. Step 3 and step 4: the same once more. Never cross your feet.', foot: [{ f: 'R', n: 1, say: 'steps out', u: .5 }, { f: 'L', n: 2, say: 'follows', u: .5 }, { f: 'R', n: 3, say: 'steps out' }, { f: 'L', n: 4, say: 'follows, ready' }], dur: 4, hold: 2.0, A: { x: 1.1, z: 2.0, pose: 'ready' }, cam: camA(0.5, 2.6, 20, 6.5, 12) },
      { cap: 'Stop, bend, ready', txt: 'Stop with a wide, balanced base: feet apart, bend your knees, weight on your toes. Step, stop, ready. Now you can go again.', dur: 0.8, hold: 2.6, A: { pose: 'bend' }, cam: camA(1.1, 2.4, 160, 5.5, 10) },
    ],
  },

  // ------------------------------------------------------------------ FOOTWORK LADDER
  {
    id: 'footwork', title: 'Quick feet: ladder footwork', cam: camA(0, 3, 60, 8, 20),
    blurb: 'Run through a ladder, backpedal, side shuffle and hop in-and-out: light, quick, bent knees. Shown for a right-footed player. Left-footed? Swap every RIGHT and LEFT foot.',
    actors: pick('A'),
    init: { A: s(0, 4.5, 'ready'), ball: null },
    steps: [
      { cap: 'Make a ladder', txt: 'Tape or chalk six squares on the ground, each about 50 cm. Start at one end in the ready position: knees bent, head up.', dur: 0.8, hold: 3.0, A: { pose: 'ready' },
        marks: ladder(4.5, 6) },
      { cap: 'One foot in each square', txt: 'Run through with one foot in each square. Step 1: right foot in square 1. Step 2: left foot in square 2. Keep going: 3 right, 4 left, 5 right, 6 left. Quick, light, on the toes.', dur: 3.2, hold: 1.4, A: { x: 0, z: 1.2, pose: 'ready' },
        marks: ladder(4.5, 6), cam: camA(0, 2.8, 70, 8, 22) },
      { cap: 'Backwards through the ladder', txt: 'Now go backwards, facing the same way. Step 1: right foot back into square 6. Step 2: left foot. Keep the knees bent and look over your shoulder to check where you are.', dur: 3.2, hold: 1.4, A: { x: 0, z: 4.5, pose: 'bend' },
        marks: ladder(4.5, 6), cam: camA(0, 2.8, 70, 8, 22) },
      { cap: 'Side shuffle', txt: 'Shuffle between two cones 3 m apart. Step 1: the right foot steps out. Step 2: the left foot follows. Never cross your feet. Stay low, with the knees bent, and turn at the cone.', dur: 3.0, hold: 1.4, A: { x: 3.3, z: 4.5, pose: 'jockeyIn' },
        marks: [cone(0.2, 4.5), cone(3.6, 4.5), lab('Cone', 0.2, 1.0, 4.5, 0.4), lab('Cone', 3.6, 1.0, 4.5, 0.4)], cam: camA(1.7, 4.5, 15, 8, 18) },
      { cap: 'Hop in', txt: 'Square 1, in: Step 1: both feet hop INTO the square, together, close. Land lightly on the toes with soft knees.', foot: { f: 'B', say: 'hop IN, together' }, hold: 2.0, A: { x: 3.3, z: 4.5, pose: 'ladderIn', jump: { h: 0.05, air: 'ladderIn', pose: 'ladderIn', loadTime: 0.16, rise: 0.18 } }, cam: camA(3.3, 4.5, 30, 5, 12),
        marks: [{ t: 'zone', x0: 3.0, z0: 4.2, x1: 3.6, z1: 4.8, c: C.gold, o: 0.35 }, ...foot(1, true, 3.38, 4.5), ...foot(2, false, 3.22, 4.5)] },
      { cap: 'Hop out', txt: 'Square 1, out: Step 2: both feet hop OUT, wide on each side of the square. Step 3: hop back IN. In, out, in, out: fast, quiet feet.', foot: { f: 'B', say: 'hop OUT, wide' }, hold: 2.0, A: { x: 3.3, z: 4.5, pose: 'ladderOut', jump: { h: 0.05, air: 'ladderOut', pose: 'ladderOut', loadTime: 0.16, rise: 0.18 } }, cam: camA(3.3, 4.5, 30, 5, 12),
        marks: [{ t: 'zone', x0: 3.0, z0: 4.2, x1: 3.6, z1: 4.8, c: C.gold, o: 0.35 }, ...foot(3, true, 3.65, 4.5), ...foot(4, false, 2.95, 4.5)] },
      { cap: 'Fast feet on the spot', txt: 'Finish with 10 seconds of tiny fast steps on the spot: right, left, right, left. Light on the toes, knees bent, head up. Then rest!', dur: 0.6, hold: 3.0, A: { pose: 'highKneeL' }, cam: camA(3.3, 4.5, 40, 5, 12) },
    ],
  },

  // ------------------------------------------------------------------ BALL MASTERY
  {
    id: 'mastery', title: 'Ball mastery: taps and rolls', cam: camA(0, 2.8, 145, 3.8, 24, 0.5),   // from the front: the foot on the ball is not hidden by the body
    blurb: 'Sole taps, toe taps and rolling the ball between your feet.',
    actors: pick('A'),
    init: { A: s(0, 3, 'ready'), ball: g(0, 2.62) },
    again: { txt: 'Now keep it going: once slowly with the words, then faster. Count the taps aloud.', cam: camA(0, 2.8, 120, 4.2, 14, 0.5), steps: [
      { of: 1, dur: 0.45, hold: 0.1, say: 'Right', hand: null }, { of: 2, dur: 0.45, hold: 0.1, say: 'Left' },
      { of: 3, dur: 0.4, hold: 0.05, say: 'Right toes', hand: null }, { of: 3, dur: 0.4, hold: 0.05, say: 'Left toes', hand: null, A: { pose: 'toeTapL' } },
    ] },
    steps: [
      { footprints: false, cap: 'Ball at your feet', txt: 'Stand with the ball in front of you. Stay on your toes, ready.', dur: 0.8, hold: 2.2, A: { pose: 'ready' } },
      { footprints: false, hand: { title: 'Sole on top', note: 'Light touch, no weight on it', on: 'ball', feet: 1, az: 75, el: 10, d: 1.5, at: [0, 0.08, 0] }, cap: 'Sole taps', txt: 'Tap the top of the ball with the bottom of your right foot. Touch it, do not stand on it. The ball stays still.', dur: 0.7, hold: 1.6,
        A: { pose: 'soleTap' }, marks: [lab('Light taps on top', 0.9, 0.9, 2.6, 0.2)] },
      { footprints: false, cap: 'Change feet', txt: 'Put the right foot down and tap with the left. Right, left, right, left. Arms out for balance.', dur: 0.9, hold: 1.8, A: { pose: 'soleTapL' } },
      { footprints: false, hand: { title: 'Under the toes', note: 'Quick, light touches', on: 'ball', feet: 1, az: 75, el: 10, d: 1.5, at: [0, 0.08, 0] }, cap: 'Toe taps', txt: 'Now only the toes touch the top of the ball. Change feet quickly, with a light spring on the standing foot.', dur: 0.9, hold: 1.8, A: { pose: 'toeTap' } },
      { footprints: false, cap: 'Inside, inside', txt: 'Roll the ball side to side between the insides of your feet. Soft touches.', dur: 0.6, hold: 3.0, A: { pose: 'dribbleTouch' },
        ball: [{ t: 0.3, from: g(0, 2.62), to: g(-0.12, 2.62), len: 0.9, trail: false }, { t: 1.4, from: g(-0.12, 2.62), to: g(0.12, 2.62), len: 0.9, trail: false }, { t: 2.5, from: g(0.12, 2.62), to: g(0, 2.62), len: 0.8 }] },
      { footprints: false, cap: 'Keep-ups', txt: 'Drop the ball onto your laces and tap it up gently. Count how many in a row!', dur: 0.8, hold: 3.6, A: { pose: 'keepUp' },
        ball: [{ t: 0, from: g(0, 2.62), to: [0.05, 0.75, 2.6], len: 0.5, trail: false }, { t: 0.55, from: [0.05, 0.75, 2.6], to: [0, 0.35, 2.62], len: 0.5, trail: false },
          { t: 1.1, from: [0, 0.35, 2.62], to: [0.05, 0.8, 2.6], len: 0.5, trail: false }, { t: 1.65, from: [0.05, 0.8, 2.6], to: [0, 0.3, 2.62], len: 0.5 }] },
    ],
  },

  // ------------------------------------------------------------------ DRIBBLE
  {
    id: 'dribble', title: 'Dribbling', cam: { at: [0, 0.6, 3], d: 8, az: 35, el: 22 },
    blurb: 'Small touches, head up, then change speed and direction round cones.',
    actors: pick('A'),
    init: { A: s(0, 7, 'dribbleTouch') },
    steps: [
      dribStep({ cap: 'Small touches', txt: 'Step 1: touch the ball with the inside of the RIGHT foot. Step 2: the left foot steps on. Step 3: touch again. A touch every second step, knees slightly bent, ball within one stride.', from: [0, 7], to: [0, 3.5], n: 5, dur: 2.2, cam: { at: [0, 0.6, 4.5], d: 7, az: 50, el: 20 } }),
      dribStep({ cap: 'Head up', txt: 'Keep stepping: right, left, right, left. Peek at the ball, then look up to see where you are going and who is near. Light steps, on the toes.', from: [0, 3.5], to: [0, 0.5], n: 5, dur: 2.2, pose: 'dribbleTouchL', cam: { at: [0, 0.8, 2], d: 6, az: 160, el: 14 },
        marks: [lab('Look up!', 0, 2.2, 0.6, 0.45)] }),
      dribStep({ cap: 'Use the outside of the foot', txt: 'Step 1: push the ball with the OUTSIDE of the right foot. Step 2: left foot steps on. Turn the toe in as you push. Use it to run straight or turn away from a defender.', from: [0, 0.5], to: [2, -1.5], n: 4, dur: 2.0, pose: 'outsideTouch', cam: { at: [1, 0.6, -0.5], d: 7, az: 70, el: 20 } }),
      { cap: 'Change direction', txt: 'Slow down near the cone with shorter steps, bend your knees and plant the outside foot beside the ball. Then cut the ball across with the inside of the other foot.', dur: 1.2, hold: 1.6, cam: { at: [2, 0.6, -2], d: 6.5, az: 40, el: 24 },
        A: s(2.3, -2.2, 'cutLow', 20), marks: [cone(2.6, -3.6), lab('Cut here', 2.6, 1.2, -3.6, 0.4)],
        ball: [{ t: 0, from: g(2.0, -2.1), to: g(2.3, -2.9), len: 0.5, trail: false }] },
      { cap: 'Cut and go!', txt: 'Step 1: push hard off the planted foot. Step 2, step 3: long quick strides away from the cone. Speed after the turn is what beats a defender.', dur: 1.3, hold: 1.4, cam: { at: [1.6, 0.6, -3.4], d: 7, az: 80, el: 20 },
        A: s(0.9, -4.6, 'runBall', 160), marks: [cone(2.6, -3.6)],
        ball: [{ t: 0, from: g(2.3, -2.9), to: g(1.0, -4.0), len: 0.6, trail: false }, { t: 0.7, from: g(1.0, -4.0), to: g(0.9, -5.1), len: 0.6 }] },
      { cap: 'Slalom', txt: 'Weave in and out of cones. Step 1: touch with the right foot, step 2: left foot steps, lean into each turn and bend your knees. Then look for the next cone.', dur: 1.0, hold: 2.4, cam: { at: [0, 0, 0.2], d: 13, az: 0, el: 72 },
        A: s(0, 4, 'dribbleTouch'),
        marks: [cone(0, 2.5), cone(0, 0.5), cone(0, -1.5), cone(0, -3.5), { t: 'arrow', pts: [[0, 4.2], [-0.8, 3.0], [0.8, 1.5], [-0.8, -0.5], [0.8, -2.5], [0, -4.5]], c: C.gold, y: 0.04, w: 0.1 }],
        ball: [{ t: 0, from: g(0, 3.5), to: g(0, 3.5), len: 0.1 }] },
    ],
  },

  // ------------------------------------------------------------------ PASS
  {
    id: 'pass', title: 'Inside-foot pass', cam: camA(0.5, 1.2, 45, 9, 18, 0.6),
    blurb: 'Two approach steps, plant beside the ball, turn the foot out, lock the ankle and follow through. Shown for a right-footed player. Left-footed? Swap every RIGHT and LEFT foot.',
    actors: pick('A', 'A2'),
    init: { A: s(0, 4.6, 'ready'), A2: back(0, -1.6, 'ready') },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0.2, 0.6, 2.4], d: 6, az: 55, el: 10 }, trace: 'rFoot', pathFrom: 3, pathTo: 4, steps: [
      { of: 'init', dur: 0.5, hold: 0.3, say: 'Face your partner', ball: { t: 0, from: [0.33, 0.11, 3.28], to: [0.33, 0.11, 3.28], len: 0.1, trail: false } },
      { of: 1, dur: 0.9, hold: 0, say: 'Step 1, step 2' },
      { of: 2, dur: 0.3, hold: 0, say: 'Foot back, toes out' },
      { of: 3, dur: 0.18, hold: 0.05, say: 'Hit with the inside' },
      { of: 4, dur: 0.35, hold: 0.5, say: 'Follow through' },
      { of: 5, dur: 0.4, hold: 0.5, say: 'Your partner cushions it' },
    ] },
    steps: [
      { cap: 'Face your partner', txt: 'Stand about 5 m apart in the ready position, knees bent. Look at your partner, and then at the ball.', dur: 0.8, hold: 2.4, A: { pose: 'ready' }, A2: { pose: 'ready' },
        marks: [{ t: 'arrow', pts: [[0.9, 4.2], [0.9, -1.0]], c: C.gold, y: 0.04, label: '5 m', ls: 0.35 }], cam: camA(0.4, 1.6, 45, 11, 18, 0.6) },
      { cap: 'Approach: step 1, step 2', txt: 'Walk up to the ball in small steps. Step 1: the RIGHT foot. Step 2: the LEFT foot lands BESIDE the ball, pointing at your partner. This is the plant foot. Step 3: the RIGHT foot, your kicking foot, comes up behind. Bend the standing knee.', foot: [{ f: 'R', n: 1, say: 'small step', u: .6 }, { f: 'L', n: 2, say: 'lands beside the ball' }, { f: 'R', n: 3, say: 'comes up behind' }], dur: 3, hold: 2.6,
        A: { x: 0, z: 3.5, pose: 'plantPass' }, A2: { pose: 'ready' }, footprints: ['A'], marks: [lab('Left foot beside the ball', 1.3, 0.3, 3.5, 0.4)], cam: camA(0.4, 3.8, 50, 6.5, 16, 0.5) },
      { cap: 'Kicking foot back, toes out', txt: 'The LEFT foot stays planted beside the ball, knee bent. Now swing the right (kicking) foot back and turn the toes out, like opening a car door. Eyes on the ball.', foot: { f: 'L', say: 'stays beside the ball', still: true }, dur: 0.8, hold: 2.8, A: { pose: 'passBack' },
        marks: [lab('Standing foot stays put', -1.2, 0.3, 3.5, 0.38)], cam: camA(0.4, 3.4, 50, 6, 16, 0.5) },
      { hand: { title: 'Inside of the foot', note: 'Toes out, ankle locked', on: 'ball', feet: 1, az: 15, el: 48, d: 1.5, at: [0, 0.08, 0] }, cap: 'Hit with the inside', txt: 'Lock the ankle with the toes up. Hit the middle of the ball with the flat inside of the foot, like the side of a shoe.', dur: 0.5, hold: 3.0, A: { pose: 'passHit' }, marks: [lab('Locked ankle', -1.1, 0.35, 3.3, 0.4)] },
      { cap: 'Follow through', txt: 'Let the kicking foot follow the ball towards your partner, then step forward onto it. This keeps the pass straight.', dur: 0.8, hold: 2.5, ball: { t: 0, from: 'A.rfoot', to: g(0, -1.0), ease: 0.75, len: 1.0 }, A: { pose: 'passFollow' },
        marks: [{ t: 'arrow', pts: [[0, 2.8], [0, -0.7]], c: C.good, y: 0.04, w: 0.12 }] },
      { cap: 'Partner cushions it', txt: 'Your partner lifts the foot, lets the ball touch the inside, and gives with the foot so it stops softly. Bend the standing knee.', dur: 0.9, hold: 2.6, A2: { pose: 'receiveCushion' }, A: { pose: 'ready' },
        cam: camA(0, -1.4, 160, 5, 12) },
      { cap: 'Pass through a gate', txt: 'Make it a game: two cones, 1 m apart. Step 1, step 2, plant, then pass the ball through the gate to your partner.', dur: 0.9, hold: 3.2, A2: { pose: 'ready' },
        cam: { at: [0, 0, 1.2], d: 11, az: 0, el: 70 }, marks: [cone(-0.5, 0.8), cone(0.5, 0.8), { t: 'arrow', pts: [[0, 3.2], [0, -0.8]], c: C.good, y: 0.05, w: 0.12 }],
        ball: { t: 0, from: g(0, 3.2), to: g(0, -1.1), len: 1.4, ease: 0.85 } },
    ],
  },

  // ------------------------------------------------------------------ RECEIVE
  {
    id: 'receive', title: 'Receiving the ball', cam: camA(0, 2, 50, 8, 16),
    blurb: 'Soft foot, open body, and a first touch into space. Shown for a right-footed player. Left-footed? Swap every RIGHT and LEFT foot.',
    actors: pick('A', 'P'),
    init: { A: s(0, 3, 'ready'), P: back(0, -2.6, 'feed'), ball: g(0, -2.0) },
    steps: [
      { cap: 'Be ready', txt: 'Parent rolls the ball. You are in the ready position, eyes on the ball.', dur: 0.8, hold: 2.2, A: { pose: 'ready' }, P: { pose: 'feed' } },
      { cap: 'Lift the foot', txt: 'Your LEFT foot is the standing foot. As the ball arrives, bend that knee, lift the right foot a little and turn it out. Meet the ball with the inside of the foot.', foot: { f: 'L', say: 'standing foot, knee bent', still: true }, dur: 0.8, hold: 3.0, A: { pose: 'receiveReach' }, P: { pose: 'feedHold' },
        ball: { t: 0, from: g(0, -2.0), to: g(0, 2.4), len: 2.2, ease: 0.8 }, marks: [lab('Pillow foot', 1.1, 0.5, 3, 0.4)] },
      { cap: 'Cushion it', txt: 'Relax the foot and let it give backwards a little. The ball stops like it landed on a pillow.', dur: 0.8, hold: 2.6, A: { pose: 'receiveCushion' },
        marks: [lab('Give with the ball', 1.1, 0.5, 3, 0.4)] },
      { cap: 'Open your body', txt: 'Better: Step 1: turn your hips half-way so you can see the whole pitch. Step 2: small step back onto the toes. Check over your shoulder before the ball comes.', dur: 1.0, hold: 3.0, A: { pose: 'receiveOpen', face: 20 }, cam: camA(0, 2.8, 160, 5.5, 14),
        marks: [lab('Check the shoulder', 0, 2.1, 3, 0.45)] },
      { cap: 'First touch into space', txt: 'Use the first touch to move the ball away from trouble and into space. Step 1, step 2: go with it, small steps, knees bent.', dur: 1.0, hold: 2.6, cam: camA(1, 2.6, 45, 7, 20),
        A: s(1.0, 2.2, 'outsideTouch', -20), ball: { t: 0, from: g(0, 2.4), to: g(1.5, 1.6), len: 1.2, ease: 0.85 },
        marks: [{ t: 'arrow', pts: [[0.2, 2.5], [1.5, 1.5]], c: C.good, y: 0.04, w: 0.12 }] },
      { cap: 'Pass it back', txt: 'Pass back with the inside of the foot. Control, then pass.', dur: 0.6, hold: 2.8, A: { pose: 'passHit', x: 1.0, z: 2.2, face: -10 },
        ball: { from: 'A.rfoot', to: g(0, -2.2), len: 1.6, ease: 0.85 }, cam: camA(0.5, 0, 50, 9, 18) },
    ],
  },

  // ------------------------------------------------------------------ SHOOT
  {
    id: 'shoot', title: 'Shooting', cam: camA(0, 1.5, 35, 10, 18, 0.8),
    blurb: 'Pick a corner, run up in steps, plant beside the ball, strike with the laces, follow through. Shown for a right-footed player. Left-footed? Swap every RIGHT and LEFT foot.',
    actors: pick('A'),
    init: { A: s(0.4, 5.4, 'ready', -6) },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0.5, 0.7, 3.2], d: 5.8, az: 60, el: 10 }, trace: 'rFoot', pathFrom: 3, pathTo: 4, steps: [
      { of: 'init', dur: 0.5, hold: 0.3, say: 'Pick a corner', ball: { t: 0, from: [0.58, 0.14, 2.8], to: [0.58, 0.14, 2.8], len: 0.1, trail: false } },
      { of: 1, dur: 1.2, hold: 0, say: 'Run up' },
      { of: 2, dur: 0.3, hold: 0, say: 'Plant, swing back' },
      { of: 3, dur: 0.18, hold: 0.05, say: 'Strike with the laces' },
      { of: 4, dur: 0.4, hold: 1.0, say: 'Follow through' },
    ] },
    steps: [
      { cap: 'Pick a corner', txt: 'Look at the goal first. Choose a corner and aim low. Low shots are harder to save.', dur: 0.9, hold: 2.8, A: s(0.4, 5.4, 'ready', -6),
        marks: [goal(0, -3, 180), { t: 'disc', x: 1.5, z: -3.3, r: 0.4, c: C.out, o: 0.7, label: 'Target', ly: 0.6 }] },
      { cap: 'Run up: steps 1, 2, 3, 4', txt: 'Run up in four steps. Step 1: the RIGHT foot. Steps 2 and 3: quicker, leaning forward. Step 4: a longer LEFT step that lands BESIDE the ball, pointing at the target. Bend the standing knee.', dur: 2.4, hold: 2.4,
        A: s(0.4, 3.2, 'plantShoot', -6), footprints: ['A'], cam: camA(0.6, 4.0, 50, 8, 18, 0.7),
        marks: [goal(0, -3, 180), { t: 'disc', x: 1.5, z: -3.3, r: 0.4, c: C.out, o: 0.7 }] },
      { cap: 'Plant, swing back', txt: 'The LEFT foot stays planted beside the ball, knee bent. Swing the kicking leg right back, toes pointing down, arms out for balance. Look at the ball.', foot: { f: 'L', say: 'plant foot, beside the ball', still: true }, dur: 0.8, hold: 2.6, A: { pose: 'shootBack' },
        marks: [goal(0, -3, 180), lab('Standing foot beside the ball', -1.3, 0.3, 3.3, 0.38)] },
      { hand: { title: 'Laces on the ball', note: 'Toes down, ankle locked', on: 'ball', feet: 1, az: 75, el: 14, d: 1.5, at: [0, 0.08, 0] }, cap: 'Strike with the laces', txt: 'Point the toes down, lock the ankle and hit the middle of the ball with the laces. Keep your eyes on the ball and your head still.', dur: 0.5, hold: 2.8, A: { pose: 'shootHit' }, marks: [goal(0, -3, 180), lab('Laces', 1.0, 0.1, 3.1, 0.4)] },
      { cap: 'Follow through', txt: 'Let the kicking leg swing through towards the target and land on the kicking foot (the next step is the RIGHT foot).', dur: 0.7, hold: 2.4, ball: { t: 0, from: 'A.rfoot', to: [1.4, 0.35, -3.3], apex: 0.2, len: 0.9, ease: 0.9 }, A: { pose: 'shootFollow' }, marks: [goal(0, -3, 180)] },
      { cap: 'Side-foot for placement', txt: 'Closer to goal? Take two steps (right, left), plant beside the ball and use the inside of the foot like a pass. It is more accurate.', dur: 1.0, hold: 3.0, A: s(-0.6, 1.4, 'passHit', 10),
        ball: { t: 'end', from: 'A.rfoot', to: g(-1.6, -3.3), len: 1.0, ease: 0.9 }, marks: [goal(0, -3, 180)], footprints: false, cam: camA(0, -0.8, 30, 8, 16) },
      { cap: 'Follow your shot', txt: 'After you shoot, sprint after the ball: step 1, step 2, step 3, bend and stay ready. Rebounds make goals!', dur: 1.5, hold: 2.0, A: s(-0.8, -0.2, 'runBall', 0), marks: [goal(0, -3, 180)], cam: camA(-0.2, 0.2, 25, 7, 18) },
    ],
  },

  // ------------------------------------------------------------------ TURN
  {
    id: 'turn', title: 'Turning with the ball', cam: { at: [0, 0.6, 2.5], d: 8, az: 45, el: 24 },
    blurb: 'Drag-back, inside hook and the Cruyff turn. Shown for a right-footed player. Left-footed? Swap every RIGHT and LEFT foot.',
    actors: pick('A'),
    init: { A: s(0, 5.5, 'dribbleTouch') },
    steps: [
      dribStep({ cap: 'Run at the cone', txt: 'Dribble towards a cone, like a defender coming at you. Step, touch, step, touch.', from: [0, 5.5], to: [0, 3.0], n: 3, dur: 1.6, cam: { at: [0, 0.6, 3], d: 8, az: 50, el: 22 }, marks: [cone(0, 1.5)] }),
      { cap: 'Sole on the ball', txt: 'Drag-back. Step 1: balance on the LEFT foot, bend the knee. Step 2: put the sole of the RIGHT foot on top of the ball and roll it back past your standing foot.', foot: { f: 'L', say: 'balance on this foot', still: true }, dur: 0.8, hold: 2.6, A: { x: 0, z: 3, pose: 'dragBack', face: 0 },
        ball: { from: g(0, 2.5), to: g(0.1, 3.2), len: 0.9, ease: 0.7 }, marks: [cone(0, 1.5), lab('Pull it back', 0.8, 0.5, 2.8, 0.4)] },
      { cap: 'Turn and push away', txt: 'Step 1: pivot on the left foot and turn your body round. Step 2: push the ball away with the inside of the other foot. Step 3: go the other way, bending your knees.', dur: 1.3, hold: 2.4, A: { x: 0.2, z: 4.6, pose: 'dribbleTouchL', face: 180 },
        ball: { from: g(0.1, 3.2), to: g(0.3, 5.4), len: 1.2 }, marks: [cone(0, 1.5), { t: 'arrow', pts: [[0.1, 3.4], [0.3, 5.5]], c: C.good, y: 0.04, w: 0.12 }] },
      { footprints: false, cap: 'Hook turn with the inside', txt: 'Step 1: plant the left foot beside the ball, knee bent. Step 2: hook the ball round with the inside of the right foot and turn your hips with it. Step 3: push away.', dur: 1.2, hold: 2.6, cam: { at: [3, 0.6, 3], d: 7, az: 40, el: 22 },
        A: s(3, 3.2, 'hookTurn', -20), ball: { t: 0, from: g(2.7, 2.7), to: g(3.7, 3.8), len: 1.1, ease: 0.9 }, marks: [lab('Hook', 3.9, 0.5, 3, 0.4)] },
      { footprints: false, cap: 'Cruyff turn: fake it', txt: 'Pretend to pass or shoot with the foot back...', dur: 0.9, hold: 2.2, cam: { at: [-3, 0.6, 3], d: 7, az: 40, el: 22 },
        A: s(-3, 3.2, 'passBack', 0), ball: { t: 0, from: g(-3.0, 2.7), to: g(-3.0, 2.7), len: 0.1 }, marks: [] },
      { footprints: false, cap: 'Cruyff turn: drag behind', txt: '...then pull the ball behind your standing leg and go the other way.', dur: 0.8, hold: 2.8, A: { x: -3, z: 3.2, pose: 'cruyff', face: 0 },
        ball: { t: 0.3, from: g(-3.0, 2.7), to: g(-3.6, 3.7), len: 0.9, ease: 0.9 }, marks: [lab('Behind the standing leg', -1.7, 0.5, 3.0, 0.38)] },
    ],
  },

  // ------------------------------------------------------------------ 1v1 ATTACK
  {
    id: 'attack1v1', title: 'Beat a defender (1v1)', cam: { at: [0, 0.8, 1], d: 10, az: 30, el: 20 },
    blurb: 'Run at the defender, fake one way, push the ball the other way and burst past. Shown for a right-footed player. Left-footed? Swap every RIGHT and LEFT foot.',
    actors: pick('A', 'B'),
    init: { A: s(0, 6, 'dribbleTouch'), B: back(0, -0.4, 'jockey') },
    steps: [
      { footprints: ['A'], ...dribStep({ cap: 'Run at the defender', txt: 'Dribble straight at the defender with your head up. Make them back off.', from: [0, 6], to: [0, 2.8], n: 4, dur: 1.8, cam: { at: [0, 0.8, 2], d: 9, az: 35, el: 20 } }),
        B: back(0, -0.4, 'jockey'), marks: [goal(0, -5.5, 180)] },
      { footprints: ['A'], cap: 'Fake one way', txt: 'Two metres away, bend your knees. Step 1: step the LEFT foot to one side and drop your shoulder. Sell the fake.', foot: { f: 'L', n: 1, say: 'out to the side, fake' }, dur: 0.9, hold: 2.4, A: s(0, 2.0, 'feintLeft', 8), B: back(0.1, -0.2, 'jockey'),
        ball: { t: 0, from: g(0, 2.3), to: g(0, 1.5), len: 0.6, trail: false }, marks: [goal(0, -5.5, 180), lab('Fake!', -1.0, 1.9, 2.0, 0.45)] },
      { footprints: ['A'], cap: 'Push the ball the other way', txt: 'Step 2: push off the left foot and take the ball the other way with the outside of the right foot. The defender is going the wrong way.', dur: 0.9, hold: 2.2,
        A: s(0.8, 1.2, 'pushPast', -15), B: back(-0.6, 0.3, 'jockeyStep'),
        ball: { t: 0, from: g(0, 1.5), to: g(1.4, 0.4), len: 0.7, ease: 0.9 }, marks: [goal(0, -5.5, 180), { t: 'arrow', pts: [[0, 1.4], [1.4, 0.4]], c: C.good, y: 0.04, w: 0.12 }] },
      { footprints: ['A'], cap: 'Burst past', txt: 'Step 1, step 2, step 3: sprint, long quick strides, leaning forward. Speed after the move is what beats the defender.', dur: 1.3, hold: 2.0, cam: { at: [1, 0.8, -1.5], d: 9, az: 50, el: 20 },
        A: s(1.7, -2.4, 'runBall', 5), B: { x: -0.5, z: 0.7, face: 150, pose: 'recover' },
        ball: [{ t: 0, from: g(1.4, 0.4), to: g(1.6, -1.2), len: 0.6, trail: false }, { t: 0.8, from: g(1.6, -1.2), to: g(1.6, -3.1), len: 0.8 }], marks: [goal(0, -5.5, 180)] },
      { footprints: ['A'], cap: 'Then shoot or pass', txt: 'Once you are past, look up. Shoot if you have space, or pass to a team-mate who is free.', dur: 0.8, hold: 2.6,
        A: s(1.4, -3.1, 'shootHit', 15), ball: { from: 'A.rfoot', to: [-0.7, 0.4, -5.7], apex: 0.2, len: 0.9, ease: 0.9 }, marks: [goal(0, -5.5, 180)] },
    ],
  },

  // ------------------------------------------------------------------ DEFEND
  {
    id: 'defend', title: 'Defending: jockey and tackle', cam: { at: [0, 0.8, 1.2], d: 11, az: 40, el: 20 },
    blurb: 'Get side-on and low, back off in small steps, shuffle with the attacker, then make a safe block tackle. Shown for a right-footed player. Left-footed? Swap every RIGHT and LEFT foot.',
    actors: pick(['A', { label: 'You (defender)' }], ['B', { label: 'Attacker' }]),
    init: { A: s(0, 2.8, 'ready'), B: back(0, -4.5, 'dribbleTouch') },
    steps: [
      { cap: 'Side-on and low', txt: 'Turn side-on, bend your knees and put your weight on your toes. One foot a little ahead. Arms out for balance. Eyes on the ball.', dur: 0.9, hold: 2.6,
        A: s(0, 2.8, 'jockey', 5), B: back(0, -4.5, 'dribbleTouch'), marks: [goal(0, 5.6, 0), lab('Side-on, knees bent', 1.2, 1.9, 2.8, 0.4)],
        ball: { t: 0, from: g(0, -4.0), to: g(0, -4.0), len: 0.1 } },
      { cap: 'Back off: step 1, step 2', txt: 'Do not dive in. Back off in small steps: step 1, step 2, bend your knees. Stay about two steps from the attacker and let them come to you.', dur: 2.0, hold: 1.4, cam: { at: [0, 0.8, 1.5], d: 11, az: 55, el: 20 },
        A: s(0, 3.9, 'jockeyIn', 5), B: { x: 0, z: 0.4, face: 180, pose: 'dribbleTouch' }, ball: touches(0, -4.5, 0, 0.4, 2.0, 5), footprints: ['A'], marks: [goal(0, 5.6, 0)] },
      { cap: 'Shuffle: step 1, lead foot', txt: 'The attacker goes right. Step 1: your RIGHT (lead) foot slides out to the side. Do not cross your feet. Keep the knees bent.', foot: { f: 'R', n: 1, say: 'lead foot, to the side' }, dur: 0.8, hold: 2.4, cam: { at: [0.3, 0.7, 3.2], d: 6.5, az: 60, el: 14 },
        A: s(0.3, 3.9, 'jockeyOut', 5), footprints: ['A'], B: { x: 0.4, z: 0.9, face: 175, pose: 'dribbleTouch' }, ball: { t: 0, from: g(0, 0.9), to: g(0.45, 1.3), len: 0.6, trail: false },
        marks: [goal(0, 5.6, 0), ...foot(1, true, 0.64, 3.85)] },
      { cap: 'Shuffle: step 2, trail foot', txt: 'Step 2: your LEFT (trailing) foot slides in until the feet are shoulder-width apart again. Stay low and keep between the ball and the goal.', foot: { f: 'L', n: 2, say: 'slides in, no crossing' }, dur: 0.8, hold: 2.4, cam: { at: [0.5, 0.7, 3.2], d: 6.5, az: 60, el: 14 },
        A: s(0.55, 3.9, 'jockeyIn', 5), footprints: ['A'], B: { x: 0.5, z: 1.2, face: 175, pose: 'dribbleTouch' }, ball: { t: 0, from: g(0.45, 1.3), to: g(0.6, 1.5), len: 0.6, trail: false },
        marks: [goal(0, 5.6, 0), ...foot(1, true, 0.64, 3.85), ...foot(2, false, 0.4, 3.9)] },
      { cap: 'Keep shuffling: right, left', txt: 'Again: right foot out (1), then left foot in (2). Small, quick steps, never crossing the feet. Always stay between the ball and the goal.', dur: 1.4, hold: 2.2,
        A: s(1.4, 3.9, 'jockeyIn', 10), B: { x: 1.3, z: 1.6, face: 170, pose: 'dribbleTouch' }, ball: { t: 0, from: g(0.6, 1.5), to: g(1.4, 2.0), len: 1.2, trail: false }, footprints: ['A'],
        marks: [goal(0, 5.6, 0), { t: 'arrow', pts: [[1.3, 2.1], [0.9, 5.0]], c: C.out, y: 0.05, w: 0.1, label: 'Block the way to goal', ls: 0.36 }] },
      { cap: 'Block tackle', txt: 'When the ball is a bit loose, step in: the front foot goes in like a wall, inside of the foot to the ball, bend the standing knee and lean in. Win the ball, not the leg.', dur: 0.9, hold: 2.6,
        A: s(1.3, 3.3, 'blockTackle', 5), B: { x: 1.3, z: 1.9, face: 170, pose: 'ready' }, ball: { t: 0.8, from: g(1.4, 2.4), to: g(2.2, 3.7), len: 0.8, ease: 0.9 }, footprints: false,
        marks: [goal(0, 5.6, 0), lab('Inside of the foot', -0.3, 0.5, 3.3, 0.4)], cam: { at: [1.3, 0.6, 2.8], d: 6, az: 60, el: 14 } },
      { cap: 'Win it, then play it', txt: 'Once you win the ball, look up and pass to a team-mate. No sliding tackles in young children\'s games.', dur: 1.0, hold: 2.6,
        A: s(1.7, 3.6, 'passFollow', -10), B: { x: 1.4, z: 2.2, face: 160, pose: 'hands' }, cam: { at: [1.5, 0.7, 3], d: 8, az: 50, el: 18 }, footprints: false,
        ball: { from: g(2.2, 3.7), to: g(4.5, 5.4), len: 1.2, ease: 0.85 }, marks: [goal(0, 5.6, 0)] },
    ],
  },

  // ------------------------------------------------------------------ THROW-IN
  {
    id: 'throwin', title: 'Throw-in', cam: { at: [9, 0.9, 0], d: 9, az: 35, el: 16 },
    blurb: 'Both hands, ball behind the head, both feet on the ground, throw it over your head.',
    actors: pick('A', 'A2'),
    init: { A: s(10.5, 0, 'throwHold', 90), A2: s(7, 0, 'ready', -90) },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [9.9, 1.0, 0], d: 5.4, az: 20, el: 8 }, steps: [
      { of: 'init', dur: 0.5, hold: 0.4, say: 'Both hands on the ball', ball: { t: 0, carry: 'A.hands' } },
      { of: 1, dur: 0.6, hold: 0, say: 'Behind your head', ball: { t: 0, carry: 'A.hands' } },
      { of: 2, dur: 0.35, hold: 0.4, say: 'Throw over your head', ball: [{ t: 0, carry: 'A.hands' }, { t: 0.35, from: 'A.hands', to: [7.2, 0.11, 0.1], apex: 1.2, bounces: 1, len: 1.3 }] },
      { of: 3, dur: 0.3, hold: 1.0, say: 'Both feet stay down' },
    ] },
    steps: [
      { hand: { title: 'A hand on each side', note: 'Thumbs behind, nearly touching', on: 'ball', hands: 2, az: 90, el: 14, d: 0.85, at: [0, -0.03, 0] }, cap: 'Stand behind the line', txt: 'The ball went over the touchline. Stand at the line facing the pitch, feet shoulder-width apart with one foot a little behind, both hands on the ball.', dur: 0.8, hold: 2.4,
        A: s(10.5, 0, 'throwHold', 90), A2: s(7, 0, 'ready', -90), ball: { t: 0, carry: 'A.hands' },
        marks: [lab('Touchline', 10, 0.3, 1.8, 0.4)] },
      { cap: 'Ball behind the head', txt: 'Bend your knees and bring the ball back behind your head with both hands. Arch your back a little, like a bow. Weight on the back foot.', dur: 1.0, hold: 2.4, A: { pose: 'throwBack' },
        ball: { t: 0, carry: 'A.hands' }, marks: [lab('Both hands', 10.3, 1.9, 0.4, 0.4)] },
      { cap: 'Throw over the head', txt: 'Step 1: push off the back foot and snap forward. Step 2: throw the ball over your head to a team-mate. Release it in front.', dur: 0.7, hold: 2.8, A: { pose: 'throwRelease' },
        ball: [{ t: 0, carry: 'A.hands' }, { t: 0.7, from: 'A.hands', to: g(7.2, 0.1), apex: 1.6, bounces: 1, len: 1.6 }] },
      { cap: 'Keep both feet on the ground', txt: 'Part of each foot must stay on or behind the line, on the ground, until the ball has left your hands. Lifting a foot is a foul throw.', dur: 0.8, hold: 3.0,
        cam: { at: [10.3, 0.4, 0], d: 6.5, az: 25, el: 22 }, A: { pose: 'throwRelease' },
        marks: [{ t: 'zone', x0: 10.0, z0: -0.6, x1: 10.9, z1: 0.6, c: C.good, o: 0.3 }, lab('Feet on the ground', 10.4, 1.0, 0.9, 0.3)] },
      { cap: 'Team-mate controls it', txt: 'You cannot score straight from a throw-in, and there is no offside. Your team-mate takes it under control.', dur: 0.9, hold: 2.8,
        cam: { at: [8, 0.9, 0], d: 8, az: 40, el: 16 }, A: { pose: 'ready' }, A2: { pose: 'receiveCushion' } },
    ],
  },

  // ------------------------------------------------------------------ GOALKEEPER
  {
    id: 'gk', title: 'Goalkeeping basics', cam: { at: [0, 1.0, 0.0], d: 10, az: 170, el: 28 },
    blurb: 'Ready stance, catch with a W, scoop low shots, dive and narrow the angle.',
    actors: pick('K', 'P'),
    init: { K: s(0, 1.6, 'gkReady'), P: back(0, -3.6, 'feedHold'), ball: [0, 1.0, -3.2] },
    steps: [
      { cap: 'Ready stance', txt: 'Stand in the middle of the goal, feet wide, bend your knees, weight on your toes, hands up in front with soft fingers.', dur: 0.9, hold: 2.6, K: { pose: 'gkReady' }, P: { pose: 'feedHold' },
        marks: [goal(0, 2.7, 0, 4, 1.9, 1.2), lab('Hands ready', 0, 1.8, 1.6, 0.4)] },
      { cap: 'Shuffle across the goal', txt: 'To get in line with the ball, shuffle. Step 1: the lead foot steps out to the side. Step 2: the other foot follows. Never cross your feet. Keep your hands up and your knees bent.', dur: 1.4, hold: 2.4,
        K: { x: 1.1, z: 1.6, pose: 'gkSlide' }, P: { pose: 'feedHold' }, cam: { at: [0.5, 0.8, 1.6], d: 8, az: 165, el: 18 }, footprints: ['K'],
        marks: [goal(0, 2.7, 0, 4, 1.9, 1.2), lab('Do not cross your feet', -0.8, 1.5, 1.6, 0.4)] },
      { cap: 'Catch high balls', txt: 'Get your body behind the ball. Make a W with your hands: thumbs close together, fingers spread. Catch it with soft arms.', hold: 1.6,
        cam: { at: [0, 1.1, 1.0], d: 6, az: 150, el: 12 }, K: { x: 0, z: 1.6, pose: ['gkHug', { lean: 14 }], jump: { h: 0.2, hit: 'gkCatchHigh', hitAt: 0.5, pose: ['gkHug', { lean: 14 }], loadTime: 0.45 } }, P: { pose: 'feed' }, footprints: false, ball: [{ t: 0, arrive: 'hit', from: [0, 1.2, -3.3], to: 'K.hands', apex: 0.9 }, { t: 'hit', carry: 'K.hands' }], marks: [goal(0, 2.7, 0, 4, 1.9, 1.2), lab('W hands', 0.9, 2.2, 1.6, 0.4)] },
      { cap: 'Hug it in', txt: 'Pull the ball into your chest and hug it. Now it is safe.', dur: 0.9, hold: 2.4, K: { pose: 'gkHug' },
        ball: { t: 0, carry: 'K.hands' }, marks: [goal(0, 2.7, 0, 4, 1.9, 1.2)] },
      { cap: 'Low shots: get down', txt: 'A ball rolling along the ground? Bend the knees, get behind it and scoop it up with both hands.', dur: 0.9, hold: 2.8,
        K: { pose: 'gkScoop' }, P: { pose: 'feed' }, ball: { t: 0, from: g(0, -3.3), to: g(0, 1.0), len: 1.4, ease: 0.85 }, marks: [goal(0, 2.7, 0, 4, 1.9, 1.2)] },
      { cap: 'Dive to the side', txt: 'For a shot to the side: step 1, the near foot steps out; step 2, push off it and reach with both hands. Practise on soft ground, starting from your knees.', dur: 0.8, hold: 2.8,
        cam: { at: [0.5, 0.8, 1.2], d: 8, az: 150, el: 20 },
        K: { x: 1.0, z: 1.6, pose: 'gkDive' }, footprints: false, P: { pose: 'feedHold' }, ball: { t: 0, from: g(0, -3.2), to: [1.7, 0.4, 1.3], apex: 0.2, len: 0.9, ease: 1 }, marks: [goal(0, 2.7, 0, 4, 1.9, 1.2)] },
      { cap: 'Come out: narrow the angle', txt: 'When the attacker dribbles at you, step out: step 1, step 2, step 3, small steps. Then stop and do a split step (bend your knees) before they shoot. The goal looks smaller from there.', dur: 1.2, hold: 2.8,
        cam: { at: [0, 0.8, 0.8], d: 10, az: 150, el: 22 },
        K: { x: 0, z: 0.1, pose: 'gkReady' }, footprints: ['K'], P: { x: 0, z: -2.5, pose: 'dribbleTouch', face: 180 }, ball: { t: 0, from: g(0, -3.0), to: g(0, -1.9), len: 1.0, trail: false },
        marks: [goal(0, 2.7, 0, 4, 1.9, 1.2), { t: 'zone', x0: -0.9, z0: -1.0, x1: 0.9, z1: 0.0, c: C.gold, o: 0.0 }, { t: 'arrow', pts: [[0, 1.4], [0, 0.4]], c: C.good, y: 0.05, w: 0.1 }] },
      { cap: 'Smother it', txt: 'If the ball is loose near you, go down bravely and cover it with your hands and body. Use a soft surface to practise.', dur: 0.9, hold: 2.8,
        K: { x: 0, z: -0.9, pose: 'gkSmother' }, footprints: false, P: { pose: 'ready' }, ball: { t: 0, from: g(0, -1.9), to: g(0, -1.9), len: 0.1 }, marks: [goal(0, 2.7, 0, 4, 1.9, 1.2)] },
    ],
  },

  // ------------------------------------------------------------------ GK DISTRIBUTION
  {
    id: 'gkplay', title: 'Goalkeeper: restarts and passes', cam: { at: [0, 0.6, -2.5], d: 13, az: 25, el: 32 },
    blurb: 'Look up, roll it out, throw it overarm or play a goal kick to a free team-mate. Shown for a right-footed player. Left-footed? Swap every RIGHT and LEFT foot.',
    actors: pick('K', 'A2', 'A3'),
    init: { K: s(0, 0.6, 'gkHug'), A2: s(-5.5, -4.5, 'ready', 20), A3: s(5.5, -6.5, 'ready', -20) },
    steps: [
      { cap: 'Look up first', txt: 'After a save, stand up, look around and find a team-mate who is free before you play the ball.', dur: 0.8, hold: 2.6,
        K: { pose: 'gkHug' }, ball: { t: 0, from: 'K.hands', to: 'K.hands', len: 0.8 }, marks: [goal(0, 1.7, 0, 4, 1.9, 1.2), { t: 'zone', x0: -2.5, z0: -2.5, x1: 2.5, z1: 1.7, c: C.gold, o: 0.25, label: 'Keeper area', ls: 0.4 }] },
      { cap: 'Roll it out', txt: 'For a short pass, step 1: step forward with the LEFT foot and bend your knees. Step 2: swing the arm back, then roll the ball underarm along the ground like bowling.', foot: { f: 'L', n: 1, say: 'front foot, knees bent' }, dur: 0.8, hold: 2.8,
        K: { pose: 'gkRoll' }, A2: { pose: 'receiveReach' }, ball: [{ t: 0, from: 'K.hands', to: [0.3, 0.35, -0.4], len: 0.5, trail: false }, { t: 0.7, from: [0.3, 0.35, -0.4], to: g(-5.3, -4.3), len: 2.0, ease: 0.8 }],
        marks: [goal(0, 1.7, 0, 4, 1.9, 1.2), { t: 'arrow', pts: [[0.3, -0.5], [-5.2, -4.2]], c: C.good, y: 0.05, w: 0.1 }] },
      { cap: 'Overarm throw', txt: 'For a longer throw, hold the ball behind the head like a javelin and throw it overarm to a team-mate.', dur: 0.9, hold: 2.8,
        K: { pose: 'gkThrowBack', face: -10 }, A2: { pose: 'ready' }, A3: { pose: 'receiveReach' }, ball: { t: 0, from: 'K.hands', to: 'K.hands', len: 0.9 },
        marks: [goal(0, 1.7, 0, 4, 1.9, 1.2)] },
      { cap: 'Throw!', txt: 'Step 1: step forward with the LEFT foot. Step 2: release at the top of the arc. Aim for your team-mate\'s feet or chest.', foot: { f: 'L', n: 1, say: 'steps forward' }, dur: 0.8, hold: 2.8,
        K: { pose: 'gkThrowHit', face: -10 }, ball: { from: 'K.hands', to: g(5.4, -6.3), apex: 2.6, bounces: 1, len: 1.7 }, marks: [goal(0, 1.7, 0, 4, 1.9, 1.2)] },
      { cap: 'Goal kick', txt: 'For a goal kick, put the ball in the goal area and kick it from there. In small games, a short pass is often best.', dur: 1.0, hold: 3.0,
        K: s(0.1, -0.2, 'passHit', 20), ball: { from: 'K.rfoot', to: g(-5.3, -4.2), len: 1.6, ease: 0.8 }, marks: [goal(0, 1.7, 0, 4, 1.9, 1.2), { t: 'zone', x0: -2.5, z0: -2.5, x1: 2.5, z1: 1.7, c: C.gold, o: 0.25, label: 'Goal area', ls: 0.4 }] },
    ],
  },

  // ------------------------------------------------------------------ SMALL-SIDED GAMES
  {
    id: 'smallsided', title: 'Small-sided games', cam: { at: [0, 0, 0], d: 21, az: 0, el: 60 },
    blurb: '3v3, 5v5 and 7v7: smaller pitches, more touches and no offside for little ones.',
    actors: pick('A', 'A2', 'A3', 'B', 'B2', 'B3'),
    init: { A: s(0, 1.2, 'ready'), A2: s(-3, 3.5, 'ready'), A3: s(3, 3.5, 'ready'), B: back(0, -2.5, 'ready'), B2: back(-3.5, -5, 'ready'), B3: back(3.5, -5, 'ready'), ball: g(0, 0.6) },
    steps: [
      { footprints: false, cap: '3v3: no goalkeepers', txt: 'Three players a side on a pitch of about 20 m by 12 m. Small goals, no goalkeeper, no offside. Everyone touches the ball lots.', dur: 0.8, hold: 3.2,
        marks: [{ t: 'zone', x0: -6, z0: -10, x1: 6, z1: 10, c: C.gold, o: 0.18, label: '3v3: 20 m x 12 m', ls: 0.9 }, cone(-1.5, 10), cone(1.5, 10), cone(-1.5, -10), cone(1.5, -10)] },
      { footprints: false, cap: 'Spread out and pass', txt: 'Do not all chase the ball. Spread out so your team-mate has space and pass to the free player.', dur: 0.9, hold: 3.0,
        A: { pose: 'passHit', x: 0, z: 1.4, face: 20 }, A2: s(-3, 3.2, 'receiveReach', 160),
        ball: { from: 'A.rfoot', to: g(-3, 3.6), len: 1.2, ease: 0.8 }, marks: [{ t: 'zone', x0: -6, z0: -10, x1: 6, z1: 10, c: C.gold, o: 0.12 }, cone(-1.5, 10), cone(1.5, 10), cone(-1.5, -10), cone(1.5, -10)] },
      { footprints: false, cap: 'Everyone defends', txt: 'When you lose the ball, everyone runs back to defend. When you win it, everyone goes forward.', dur: 1.2, hold: 2.8,
        A: s(0, 3.5, 'jockey', 0), A2: s(-3, 5, 'jockey', 0), A3: s(3, 5, 'jockey', 0), B: { x: -3, z: 3.2, face: 180, pose: 'dribbleTouch' }, B2: back(0, -1.5, 'ready'), B3: back(3.5, -2, 'ready'),
        ball: { t: 0, from: g(-3, 3.6), to: g(-3, 3.9), len: 0.8, trail: false },
        marks: [{ t: 'zone', x0: -6, z0: -10, x1: 6, z1: 10, c: C.gold, o: 0.12 }, { t: 'arrow', pts: [[-3, 3.2], [-3, 4.4]], c: C.blue, y: 0.05, w: 0.1 }] },
      { footprints: false, cap: '5v5: 30 m by 20 m', txt: 'At about 7 to 9, play 5v5 on a bigger pitch, often with goalkeepers. Usually still no offside.', dur: 1.0, hold: 3.4, cam: { at: [0, 0, 0], d: 34, az: 0, el: 62 },
        A: s(0, 3, 'ready'), A2: s(-5, 6, 'ready'), A3: s(5, 6, 'ready'), B: back(0, -3, 'ready'), B2: back(-5, -6, 'ready'), B3: back(5, -6, 'ready'),
        marks: [{ t: 'zone', x0: -10, z0: -15, x1: 10, z1: 15, c: C.blue, o: 0.18, label: '5v5: 30 m x 20 m', ls: 1.3 }] },
      { footprints: false, cap: '7v7: 50 m by 30 m', txt: 'At about 9 to 11, play 7v7 with a goalkeeper and shapes like 2-3-1. Offside may start at 10 or 11. Check your league.', dur: 1.0, hold: 3.4, cam: { at: [0, 0, 0], d: 52, az: 0, el: 62 },
        marks: [{ t: 'zone', x0: -15, z0: -25, x1: 15, z1: 25, c: C.purple, o: 0.18, label: '7v7: 50 m x 30 m', ls: 1.8 }] },
    ],
  },

  // ------------------------------------------------------------------ SHAPE
  {
    id: 'shape', title: 'Positions and shape', cam: { at: [0, 0, 2], d: 19, az: 0, el: 60 },
    blurb: 'Support the ball in a triangle, spread out, and learn the 5v5 and 7v7 shapes.',
    actors: pick('A', 'A2', 'A3'),
    init: { A: s(0, 0, 'ready'), A2: s(-3.5, 3.5, 'ready'), A3: s(3.5, 3.5, 'ready'), ball: g(0, -0.5) },
    steps: [
      { footprints: false, cap: 'Support the ball: a triangle', txt: 'The player with the ball needs team-mates close by, to the side and behind: a triangle, so there are always two passing options.', dur: 0.8, hold: 3.2,
        marks: [{ t: 'arrow', pts: [[0, 0.5], [-3.0, 3.1]], c: C.good, y: 0.05, w: 0.12 }, { t: 'arrow', pts: [[0, 0.5], [3.0, 3.1]], c: C.good, y: 0.05, w: 0.12 }, lab('Make a triangle', 0, 1.2, 5, 0.7)] },
      { footprints: false, cap: 'Not in a straight line', txt: 'If team-mates line up behind each other, the one behind cannot get the ball. Move into a clear space!', dur: 1.0, hold: 3.0,
        A2: { x: 0, z: 3.5 }, A3: { x: 0, z: 6.5 }, marks: [lab('Hiding behind each other', 0, 1.2, 8.5, 0.6, { bg: 'rgba(200,50,30,.9)' }), { t: 'arrow', pts: [[0, 0.6], [0, 3.0]], c: C.out, y: 0.05, w: 0.12 }] },
      { footprints: false, cap: 'Spread out, use the width', txt: 'Spread wide to stretch the defenders. The ball can go to either side.', dur: 1.2, hold: 3.0,
        A2: { x: -7.5, z: 1.5 }, A3: { x: 7.5, z: 1.5 }, marks: [{ t: 'arrow', pts: [[-1, 0.3], [-6.5, 1.3]], c: C.good, y: 0.05, w: 0.12 }, { t: 'arrow', pts: [[1, 0.3], [6.5, 1.3]], c: C.good, y: 0.05, w: 0.12 }, lab('Use the width', 0, 1.2, 4, 0.7)] },
      { footprints: false, cap: '5v5 shape: the diamond', txt: 'A good 5v5 shape: goalkeeper, one defender, two midfielders wide and one attacker. Always keep the shape.', dur: 1.2, hold: 3.6,
        A: { x: 0, z: -5, pose: 'ready' }, A2: { x: -5, z: 1 }, A3: { x: 5, z: 1 },
        marks: [{ t: 'disc', x: 0, z: 8, r: 0.6, c: C.blue, o: 0.8, label: 'Defender', ls: 0.5, ly: 1.5 }, { t: 'disc', x: 0, z: 13, r: 0.6, c: C.gold, o: 0.9, label: 'Keeper', ls: 0.5, ly: 1.5 },
          lab('Attacker', 0, 2, -5, 0.7), lab('Midfielder', -5, 2, 1, 0.7), lab('Midfielder', 5, 2, 1, 0.7),
          { t: 'arrow', pts: [[0, -4], [-4.5, 0.5]], c: C.white, y: 0.04, w: 0.06, o: 0.6 }, { t: 'arrow', pts: [[0, -4], [4.5, 0.5]], c: C.white, y: 0.04, w: 0.06, o: 0.6 }] },
      { footprints: false, cap: '7v7 shape: 2-3-1', txt: 'In 7v7 try 2-3-1: two defenders, three midfielders and one striker, plus the keeper. Or 3-2-1 for more defence.', dur: 1.2, hold: 3.6, cam: { at: [0, 0, 2], d: 30, az: 0, el: 62 },
        A: { x: 0, z: -9 }, A2: { x: -8, z: 0 }, A3: { x: 8, z: 0 },
        marks: [{ t: 'disc', x: 0, z: 1, r: 0.6, c: C.blue, o: 0.8, label: 'Midfielder', ls: 0.5, ly: 1.5 }, { t: 'disc', x: -5, z: 9, r: 0.6, c: C.blue, o: 0.8, label: 'Defender', ls: 0.5, ly: 1.5 }, { t: 'disc', x: 5, z: 9, r: 0.6, c: C.blue, o: 0.8, label: 'Defender', ls: 0.5, ly: 1.5 },
          { t: 'disc', x: 0, z: 14, r: 0.6, c: C.gold, o: 0.9, label: 'Keeper', ls: 0.5, ly: 1.5 }, lab('Striker', 0, 2, -9, 0.5), lab('Midfielder', -8, 2, 0, 0.5), lab('Midfielder', 8, 2, 0, 0.5)] },
      { footprints: false, cap: 'Everyone has a job', txt: 'Defenders protect the goal, midfielders link the team, attackers score. All of them attack and defend. Try every position!', dur: 0.8, hold: 3.4,
        marks: [lab('Everyone attacks and defends', 0, 1.5, 4, 0.7)] },
    ],
  },

  // ------------------------------------------------------------------ SET PIECES
  {
    id: 'setpieces', title: 'Set pieces: corner, free kick, penalty', cam: { at: [0, 0.8, -11], d: 13, az: 20, el: 22 },
    blurb: 'Corners, goal kicks, free kicks with a wall and penalty kicks.',
    actors: pick('A', 'A2', 'K'),
    init: { A: s(9.4, -15.2, 'ready', 118), A2: s(3, -11.5, 'ready', -60), K: s(0, -15.2, 'gkReady') },
    steps: [
      { footprints: false, cap: 'Corner kick', txt: 'Ball in the corner arc. Opponents stay at least 9 m away (about 10 yards). You can score directly, but a short pass to a free team-mate often works best.', dur: 1.0, hold: 3.0,
        cam: { at: [5, 0.8, -12], d: 13, az: 45, el: 24 }, A: s(9.2, -15.1, 'passHit', 118), ball: { from: 'A.rfoot', to: g(3.2, -11.8), apex: 1.4, bounces: 1, len: 1.6 }, K: s(0, -15.2, 'gkReady'),
        marks: [lab('Corner kick', 9.2, 1.0, -13.6, 0.5)] },
      { footprints: false, cap: 'Goal kick', txt: 'Ball in the goal area. The keeper (or a defender) kicks it out and the ball is in play when it moves. The other team stays out of the penalty area.', dur: 1.0, hold: 3.0,
        cam: { at: [0, 0.8, -10], d: 14, az: 170, el: 24 }, A: s(0, -13.4, 'passHit', -10), A2: s(-5, -7, 'receiveReach', 160), K: s(2.5, -15.2, 'ready'),
        ball: { from: 'A.rfoot', to: g(-5, -7.4), len: 1.4, ease: 0.85 }, marks: [{ t: 'zone', x0: -5, z0: -16, x1: 5, z1: -12, c: C.gold, o: 0.18 }, lab('Goal kick', 0, 1.8, -12.5, 0.5)] },
      { footprints: false, cap: 'Free kick with a wall', txt: 'After a foul, take a free kick from where it happened. The wall stands back (about 9 m for adults, 5 m in small games). Chip over it or pass to a team-mate.', dur: 1.0, hold: 3.0,
        cam: { at: [1, 0.8, -9], d: 12, az: 15, el: 22 }, A: s(2, -5.4, 'shootBack', 10), A2: s(-4, -8, 'ready', 160), K: s(0, -15.2, 'gkReady'),
        marks: [cone(0, -10.5), cone(1, -10.5), cone(2, -10.5), lab('Wall', 1, 0.8, -10.5, 0.4), { t: 'ball', x: 2.2, z: -5.9 }] },
      { footprints: false, cap: 'The kick', txt: 'Look at the goal, take a calm run-up and strike over or around the wall.', dur: 0.5, hold: 2.8, A: { pose: 'chipFollow' },
        ball: { from: 'A.rfoot', to: [-1.3, 0.7, -16.1], apex: 2.4, len: 1.3, ease: 1 }, marks: [cone(0, -10.5), cone(1, -10.5), cone(2, -10.5)] },
      { footprints: false, cap: 'Penalty kick', txt: 'A foul by a defender inside their own penalty area gives a penalty. Only the kicker and the keeper can be in the area. The keeper keeps a foot on the goal line.', dur: 1.0, hold: 3.0,
        cam: { at: [0, 0.8, -11], d: 11, az: 20, el: 18 }, A: s(0.3, -8.9, 'shootBack', 0), A2: s(-9, -4, 'ready', 150), K: s(0, -15.4, 'gkReady'),
        marks: [{ t: 'zone', x0: -5, z0: -16, x1: 5, z1: -12, c: C.out, o: 0.0 }, { t: 'disc', x: 0, z: -10, r: 0.3, c: C.out, o: 0.9, label: 'Penalty spot', ls: 0.4, ly: 0.6 }, { t: 'ball', x: 0, z: -10 }] },
      { footprints: false, cap: 'Shoot!', txt: 'Pick a corner, stay calm and strike it low.', dur: 0.5, hold: 2.8, A: { pose: 'shootHit' }, K: { x: -0.8, z: -15.4, pose: 'gkDive' },
        ball: { from: 'A.rfoot', to: [1.5, 0.4, -16.3], apex: 0.1, len: 0.8, ease: 0.9 } },
    ],
  },

  // ------------------------------------------------------------------ RESTARTS
  {
    id: 'restarts', title: 'Kick-off, out of play and goals', cam: { at: [0, 0, -2], d: 30, az: 0, el: 62 },
    blurb: 'Kick-off, throw-in, goal kick, corner kick and what counts as a goal.',
    actors: pick('A', 'A2', 'B', 'B2'),
    init: { A: s(0, 0.8, 'ready'), A2: s(-4, 0.8, 'ready'), B: back(3.5, -3, 'ready'), B2: back(-3.5, -3, 'ready'), ball: g(0, 0) },
    steps: [
      { footprints: false, cap: 'Kick-off', txt: 'The game starts with a kick-off in the middle. Everyone is in their own half, and the other team stays outside the centre circle.', dur: 0.8, hold: 3.2,
        marks: [{ t: 'disc', x: 0, z: 0, r: 2.5, c: C.gold, o: 0.18 }, lab('Kick-off', 0, 1.5, 0, 0.6), lab('Other team: stay outside', 3.5, 1.3, -3, 0.45)] },
      { footprints: false, cap: 'Throw-in', txt: 'The WHOLE ball crosses the touchline: throw-in to the team that did NOT touch it last.', dur: 0.8, hold: 3.2,
        ball: { t: 0.2, from: g(0, 0), to: g(11.2, -5), ease: 0.9, len: 1.2 }, marks: [{ t: 'zone', x0: 9.9, z0: -16, x1: 10.1, z1: 16, c: C.gold, o: 0.9 }, lab('Throw-in', 9, 1.2, -6, 0.55)] },
      { footprints: false, cap: 'Goal kick', txt: 'The ball crosses the goal line, last touched by the attackers: goal kick to the defenders.', dur: 0.8, hold: 3.2, cam: { at: [0, 0, -11], d: 22, az: 0, el: 62 },
        ball: { t: 0.2, from: g(2, -11), to: g(2.5, -16.6), ease: 0.9, len: 1.0 }, marks: [{ t: 'zone', x0: -10, z0: -16.1, x1: 10, z1: -15.9, c: C.gold, o: 0.9 }, lab('Goal kick', 4, 1.2, -14, 0.5)] },
      { footprints: false, cap: 'Corner kick', txt: 'The ball crosses the goal line, last touched by the defenders: corner kick to the attackers.', dur: 0.8, hold: 3.2,
        ball: { t: 0.2, from: g(-6, -11), to: g(-7, -16.6), ease: 0.9, len: 1.0 }, marks: [{ t: 'disc', x: -9.6, z: -15.6, r: 0.8, c: C.out, o: 0.7, label: 'Corner', ls: 0.5, ly: 1 }, { t: 'zone', x0: -10, z0: -16.1, x1: 10, z1: -15.9, c: C.gold, o: 0.9 }] },
      { footprints: false, cap: 'Goal!', txt: 'It is a goal when the WHOLE ball goes over the goal line, between the posts and under the crossbar.', dur: 0.8, hold: 3.2, cam: { at: [0, 0.5, -14], d: 12, az: 20, el: 30 },
        ball: { t: 0.2, from: g(0, -11.5), to: [0.4, 0.3, -16.6], apex: 0.4, ease: 0.9, len: 1.0 }, marks: [lab('GOAL!', 0, 2.8, -16, 0.9, { bg: 'rgba(31,166,74,.95)' })] },
    ],
  },

  // ------------------------------------------------------------------ FOULS
  {
    id: 'fouls', title: 'Fouls, free kicks and cards', cam: { at: [0, 0.8, 0], d: 11, az: 30, el: 20 },
    blurb: 'Fair challenges, fouls, handball, free kicks and what yellow and red cards mean.',
    actors: pick('A', 'B', ['P', { label: 'Referee' }]),
    init: { A: s(0, 3, 'blockTackle'), B: back(0.6, 1.6, 'dribbleTouch'), P: s(-4, 1.5, 'relaxed', 90), ball: g(0.5, 2.1) },
    steps: [
      { footprints: false, cap: 'A fair challenge', txt: 'Playing the ball with the foot is fair. Win the ball, not the player.', dur: 0.8, hold: 3.0,
        A: s(0.3, 2.7, 'blockTackle', 0), B: back(0.6, 1.3, 'dribbleTouch'), ball: { t: 0, from: g(0.5, 2.0), to: g(0.5, 2.0), len: 0.1 },
        marks: [lab('Fair: playing the ball', 1.6, 1.8, 1.9, 0.45, { bg: 'rgba(31,140,60,.95)' })] },
      { footprints: false, cap: 'A foul: pushing', txt: 'Pushing, tripping, holding, kicking or jumping at a player is a foul.', dur: 0.8, hold: 3.0,
        A: s(0.6, 2.7, 'pushArms', 0), B: { x: 0.7, z: 1.5, face: 200, pose: 'recover' }, ball: { t: 0, from: g(0.5, 2.0), to: g(1.5, 0.8), len: 0.9, ease: 0.9 },
        marks: [lab('Foul: pushing', 1.6, 1.9, 2.0, 0.45, { bg: 'rgba(200,50,30,.95)' })] },
      { footprints: false, cap: 'Handball', txt: 'Touching the ball with the hand or arm on purpose is also a foul. (The goalkeeper may use hands in their own penalty area.)', dur: 0.8, hold: 3.0,
        A: s(0.4, 2.7, 'armsSide', 0), B: back(0.6, 1.2, 'ready'), ball: { t: 0, from: g(1.5, 1.2), to: [0.9, 1.1, 2.6], apex: 0.3, len: 0.8 },
        marks: [lab('Handball: on purpose', 1.6, 2.1, 2.6, 0.45, { bg: 'rgba(200,50,30,.95)' })] },
      { footprints: false, cap: 'Free kick', txt: 'The referee blows the whistle and points. The other team gets a free kick where the foul happened. A direct free kick can score straight away.', dur: 1.0, hold: 3.2,
        A: s(1.0, 2.6, 'hands', 0), B: back(0.6, 1.3, 'ready'), P: s(-1.6, 1.6, 'refPoint', -90), ball: { t: 0, from: g(0.5, 1.4), to: g(0.5, 1.4), len: 0.1 },
        marks: [lab('Free kick to blue', 0.5, 1.9, 1.4, 0.5)] },
      { footprints: false, cap: 'Yellow card = a warning', txt: 'A yellow card is a caution for unfair play, arguing or repeated fouls.', dur: 0.8, hold: 3.0,
        P: s(-1.4, 1.8, 'flagUp', -80), marks: [lab('YELLOW CARD: warning', -1.4, 2.3, 1.8, 0.55, { bg: '#f2c230', fg: '#222222' })] },
      { footprints: false, cap: 'Red card = sent off', txt: 'A red card means the player leaves the game: a serious foul, violent behaviour or a second yellow card. Fair play is always the aim!', dur: 0.8, hold: 3.2,
        marks: [lab('RED CARD: sent off', -1.4, 2.3, 1.8, 0.55, { bg: '#d3202a', fg: '#ffffff' })] },
    ],
  },

  // ------------------------------------------------------------------ OFFSIDE
  {
    id: 'offside', title: 'Offside (simplified)', cam: { at: [0, 0, -8], d: 20, az: 0, el: 58 },
    blurb: 'Do not be past the second-last defender when the ball is passed to you. For about 10 and over.',
    actors: pick(['A', { label: 'Attacker' }], ['A2', { label: 'Passer' }], ['B', { label: 'Last outfield defender' }], 'K', ['P', { label: 'Assistant referee' }]),
    init: { A: s(3, -7.8, 'ready'), A2: s(-2.5, -3.5, 'ready', -10), B: back(0, -9.2, 'ready'), K: back(0, -14.9, 'gkReady'), P: s(-10.6, -9.2, 'relaxed', -90), ball: g(-2.2, -4.0) },
    steps: [
      { footprints: false, cap: 'The offside line', txt: 'Look at the second-last defender (the goalkeeper is usually the last). Imagine a line across the pitch at that defender.', dur: 0.9, hold: 3.4,
        marks: [{ t: 'zone', x0: -10, z0: -9.35, x1: 10, z1: -9.05, c: C.out, o: 0.9 }, lab('Offside line: second-last defender', -3.5, 1.2, -9.2, 0.55), lab('Last defender: keeper', 0, 1.5, -14.9, 0.45)] },
      { footprints: false, cap: 'ONSIDE: level or behind', txt: 'If you are level with that line or behind it when the pass is played, you are onside. Go and score!', dur: 0.9, hold: 3.2,
        A: s(3, -8.0, 'ready', 0), A2: s(-2.5, -3.5, 'passHit', -10), ball: { from: 'A2.rfoot', to: g(3, -8.5), apex: 0.4, len: 1.8, ease: 0.9 },
        marks: [{ t: 'zone', x0: -10, z0: -9.35, x1: 10, z1: -9.05, c: C.out, o: 0.9 }, lab('ONSIDE', 4.6, 1.4, -8.0, 0.65, { bg: 'rgba(31,140,60,.95)' })] },
      { footprints: false, cap: 'OFFSIDE: past the line', txt: 'If you are closer to the goal line than that defender when the pass is played, you are offside. The referee gives a free kick to the other team.', dur: 0.9, hold: 3.4,
        A: s(3, -11.6, 'ready', 0), A2: s(-2.5, -3.5, 'passHit', -10), P: s(-10.6, -11.6, 'flagUp', -90), ball: { from: 'A2.rfoot', to: g(3, -12.2), apex: 0.4, len: 1.8, ease: 0.9 },
        marks: [{ t: 'zone', x0: -10, z0: -9.35, x1: 10, z1: -9.05, c: C.out, o: 0.9 }, lab('OFFSIDE', 4.6, 1.4, -11.6, 0.65, { bg: 'rgba(200,50,30,.95)' }), lab('Flag up', -9, 1.9, -11.6, 0.4)] },
      { footprints: false, cap: 'It is about the moment of the pass', txt: 'Start behind the line and run AFTER the pass is played. That is fine: you were onside when the ball was kicked.', dur: 1.6, hold: 2.4,
        A: s(3, -11.2, 'runBall', 0), A2: s(-2.5, -3.5, 'passHit', -10), P: s(-10.6, -9.2, 'relaxed', -90), ball: { t: 0, from: 'A2.rfoot', to: g(3, -11.6), apex: 0.4, len: 1.8, ease: 0.9 },
        marks: [{ t: 'zone', x0: -10, z0: -9.35, x1: 10, z1: -9.05, c: C.out, o: 0.9 }, { t: 'arrow', pts: [[3, -7.8], [3, -11.2]], c: C.good, y: 0.05, w: 0.12 }, lab('Run after the pass: OK', 5.0, 1.4, -9.5, 0.5, { bg: 'rgba(31,140,60,.95)' })] },
      { footprints: false, cap: 'When offside does not apply', txt: 'No offside from a throw-in, goal kick or corner. You cannot be offside in your own half. Little kids play with no offside at all.', dur: 0.8, hold: 3.6,
        marks: [{ t: 'zone', x0: -10, z0: -0.2, x1: 10, z1: 16, c: C.good, o: 0.2, label: 'Own half: never offside', ls: 0.55 }, lab('Throw-in, goal kick, corner: no offside', 0, 1.5, -5, 0.55)] },
    ],
  },

  // ------------------------------------------------------------------ WARM-UP
  {
    id: 'warmup', title: 'Warm-up moves', cam: camA(0, 3, 150, 4.8, 12),
    blurb: 'Each move at real speed, then slowly, then together with a counter.',
    actors: pick('A'),
    init: { A: s(0, 3, 'relaxed'), ball: null },
    // `move` names a repeating move in moves.js. Tap "Keep repeating" on the picture to stay on one move.
    steps: [
      { cap: 'Easy jog', txt: 'Start with an easy jog for two minutes. Light and bouncy.', move: 'jog' },
      { cap: 'High knees', txt: 'Lift the knees, swing the arms. Quick and light on the toes.', move: 'highKnees' },
      { cap: 'Jumping jacks', txt: 'Jump the feet wide and the arms overhead. 20 seconds.', move: 'jacks' },
      { cap: 'Leg swings', txt: 'Hold a wall or a hand. Swing one leg forward and back like a pendulum, ten times each. Do not kick: swing smoothly.', move: 'legSwings' },
      { cap: 'Lunges', txt: 'Step 1: a big step forward, bend BOTH knees (back knee nearly touches the floor, front knee over the ankle). Step 2: push back up, then the other leg. Five each leg.', move: 'lunges' },
      { cap: 'Side lunges', txt: 'Step 1: step wide to the side and bend that knee. Step 2: push back to the middle. Keep the other leg straight. Five each side.', move: 'sideLunges' },
      { cap: 'Cool-down: front of the thigh', txt: 'After the session, hold each stretch for 20 seconds. Breathe out slowly, no bouncing.', move: 'quad' },
      { cap: 'Cool-down: back of the thigh', txt: 'One heel in front, leg straight, toes up. Bow forward with a long back. 20 seconds each leg.', move: 'hamstring' },
    ],
  },

  // ------------------------------------------------------------------ FEED
  {
    id: 'feed', title: 'Parent feeding the ball', cam: { at: [0, 0.8, 0], d: 11, az: 55, el: 18 },
    blurb: 'How a parent rolls or tosses the ball so the child gets lots of good touches.',
    actors: pick('A', 'P'),
    init: { A: s(0, 2.6, 'ready'), P: back(0, -3.2, 'feedHold'), ball: g(0, -2.6) },
    steps: [
      { footprints: false, cap: 'Roll it slowly', txt: 'Stand about 5 m away. Roll the ball along the ground, slowly and straight at the child\'s feet.', dur: 0.8, hold: 3.0,
        P: { pose: 'feed' }, A: { pose: 'receiveReach' }, ball: { t: 0, from: g(0, -2.6), to: g(0, 2.1), len: 2.4, ease: 0.8 }, marks: [lab('Same speed, same spot', 1.4, 1.4, -2.2, 0.4)] },
      { footprints: false, cap: 'Child controls and passes back', txt: 'The child cushions the ball with the inside of the foot, then passes it back.', dur: 0.8, hold: 3.0,
        P: { pose: 'feedHold' }, A: { pose: 'passHit' }, ball: { from: 'A.rfoot', to: g(0, -2.6), len: 2.4, ease: 0.8 } },
      { footprints: false, cap: 'Toss for a bounce', txt: 'When the child is ready, toss the ball underarm so it bounces once. The child controls it with the foot. (No headers!)', dur: 0.9, hold: 3.0,
        P: { pose: 'feed' }, A: { pose: 'receiveReach' }, ball: { t: 0, from: [0, 1.0, -2.7], to: g(0, 2.0), apex: 1.0, bounces: 1, len: 2.0 }, marks: [lab('Soft toss, one bounce', 1.4, 1.5, -2.2, 0.4)] },
      { footprints: false, cap: 'Left and right', txt: 'Roll the ball a little to the left or right so the child has to move to it and use both feet.', dur: 0.8, hold: 3.0,
        P: { pose: 'feed' }, A: { x: 1.4, z: 2.4, pose: 'receiveReach' }, ball: { t: 0, from: g(0, -2.6), to: g(1.5, 2.1), len: 2.4, ease: 0.8 }, marks: [{ t: 'arrow', pts: [[0, -2.5], [1.5, 2.0]], c: C.good, y: 0.05, w: 0.1 }] },
      { footprints: false, cap: 'Feed for a shot', txt: 'Roll the ball into the child\'s path so they can run on to it and shoot at a cone goal.', dur: 1.0, hold: 3.0, cam: { at: [0, 0.8, 0], d: 12, az: 45, el: 20 },
        P: { pose: 'feed' }, A: s(0, 1.0, 'shootBack', 0), ball: { t: 0, from: g(0, -2.6), to: g(0, 0.4), len: 1.6, ease: 0.9 }, marks: [goal(0, -5.6, 180, 3, 1.4, 1)] },
    ],
  },

  // ------------------------------------------------------------------ SPACE
  {
    id: 'space', title: 'Small-space set-up (apartment, courtyard)', venue: 'yard', cam: { at: [0, 0.6, -2], d: 9, az: 25, el: 24 },
    blurb: 'A 3 m square, a wall, cone goals and a soft ball: football in a tiny space.',
    actors: pick('A'),
    init: { A: s(0, -2.4, 'ready'), ball: g(0.1, -3.0) },
    steps: [
      { footprints: false, cap: 'Mark your area', txt: 'Use four cones to make a 3 m by 3 m square. That is all you need for dribbling and close control.', dur: 0.8, hold: 3.0,
        marks: [cone(-1.5, -1), cone(1.5, -1), cone(-1.5, -4), cone(1.5, -4), { t: 'zone', x0: -1.5, z0: -4, x1: 1.5, z1: -1, c: C.gold, o: 0.2, label: '3 m x 3 m', ls: 0.4 }] },
      { footprints: false, ...dribStep({ cap: 'Soft ball, soft touches', txt: 'Use a size 3 or foam ball. Tiny touches, turning at each side, ball always inside the square.', from: [-1, -1.8], to: [1, -3.2], n: 5, dur: 2.2, pose: 'dribbleTouch', cam: { at: [0, 0.6, -2.4], d: 8, az: 30, el: 26 } }),
        marks: [cone(-1.5, -1), cone(1.5, -1), cone(-1.5, -4), cone(1.5, -4), { t: 'zone', x0: -1.5, z0: -4, x1: 1.5, z1: -1, c: C.gold, o: 0.2 }] },
      { footprints: false, cap: 'Pass against the wall', txt: 'A wall is a perfect partner. Pass the ball softly against it with the inside of the foot and stop it when it comes back.', dur: 0.5, hold: 3.0,
        A: s(0, -2.8, 'passHit', 0), cam: { at: [0, 0.6, -4], d: 9, az: 30, el: 22 },
        ball: [{ from: 'A.rfoot', to: g(0, -5.85), len: 1.0, ease: 0.85 }, { t: 1.3, from: g(0, -5.85), to: g(0, -3.6), len: 1.2, ease: 0.8 }],
        marks: [lab('Wall', 0, 2.7, -6.0, 0.5)] },
      { footprints: false, cap: 'Cone goals and a soft shot', txt: 'Two cones are a goal. Take small, soft shots with a foam ball. Not at windows, cars or people!', dur: 0.8, hold: 3.0,
        A: s(0, -2.4, 'shootHit', 0), cam: { at: [0, 0.6, -4], d: 9, az: 25, el: 22 }, ball: { from: 'A.rfoot', to: g(0.5, -5.6), len: 1.0, ease: 0.9 },
        marks: [cone(-1, -5.6), cone(1, -5.6), lab('Cone goal', 0, 1.4, -5.6, 0.45)] },
      { footprints: false, cap: 'Watch out!', txt: 'Check for cars, windows, doors, plants and neighbours. Play at a sensible time and keep the noise down.', dur: 0.8, hold: 3.4, cam: { at: [0, 0.6, -1], d: 12, az: 25, el: 35 },
        marks: [lab('Windows', -3.9, 2.2, -4.5, 0.5), lab('Cars and bikes', 3.6, 1.2, 0.5, 0.5), lab('Soft ball only', 0, 1.8, -2.5, 0.5)] },
    ],
  },

  // ------------------------------------------------------------------ SAFE
  {
    id: 'safe', title: 'Safety first (no heading under 12)', cam: camA(0, 3, 150, 6, 14),   // from the front: shin pads and kit show
    blurb: 'Warm up, the right kit, no heading for under-12s, no sliding tackles, fixed goals and plenty of water.',
    actors: pick('A'),
    init: { A: s(0, 3, 'relaxed'), ball: null },
    steps: [
      { footprints: false, cap: 'Warm up first', txt: 'Always warm up before kicking. Cold muscles are more likely to be injured.', dur: 0.8, hold: 2.6, A: { pose: 'jackOpen' }, marks: [lab('Warm up first', 0, 2.2, 3, 0.55)] },
      { footprints: false, cap: 'The right kit', txt: 'Shoes with good grip for the surface. Shin pads for games. Check the ground for stones and glass.', dur: 0.8, hold: 2.8, A: { pose: 'ready' }, cam: camA(0, 3, 150, 3.6, 8, 0.4),
        marks: [lab('Grippy shoes, shin pads', 0, 1.3, 3, 0.45)] },
      { footprints: false, cap: 'No heading under 12', txt: 'Children under 12 should not practise heading. Follow your football association\'s youth heading guidance. For 12 and over it is optional: a soft ball, short tosses, only a few.', dur: 0.8, hold: 4.0, A: { pose: 'ready' },
        marks: [lab('NO HEADING under 12', 0, 2.2, 3, 0.65, { bg: '#d3202a', fg: '#ffffff' }), { t: 'ball', x: 0.9, y: 0.11, z: 2.4 }] },
      { footprints: false, cap: 'From 12: jump first, head later', txt: 'For older players, and only with a coach or club that allows it. Start with a light foam ball and only a few tries. Bend, push off both feet, arms out for balance. Meet the ball with the forehead, eyes open, mouth closed.', hold: 1.6,
        A: { x: 0, z: 3, pose: 'jumpLand', jump: { h: 0.22, hit: 'headHit', air: 'headBack', hitAt: 0.5, pose: 'jumpLand', loadTime: 0.5 } }, cam: camA(0, 2.6, 75, 5.4, 8, 1.0),
        ball: [{ t: 0, arrive: 'hit', from: [0, 1.5, -0.6], to: 'A.head', apex: 0.7 }, { t: 'hit', from: 'A.head', to: [0, R, -1.2], apex: 0.2, len: 0.8, bounces: 1 }], marks: [lab('12 and older only', 0, 2.5, 3, 0.45)] },
      { footprints: false, cap: 'Land soft after every jump', txt: 'This one is for all ages, without a ball. Land on both feet, toes first. Let the knees bend over the toes, quiet as a cat. Stiff legs jar the knees and the back.', hold: 2.0,
        A: { x: 0, z: 3, pose: 'jumpLand', jump: { h: 0.2, hit: ['headHit', { ru: [0.3, 0.9, -0.3], rf: [0.1, 1, -0.1], lu: [-0.3, 0.9, -0.3], lf: [-0.1, 1, -0.1] }], pose: 'jumpLand', loadTime: 0.5 } }, cam: camA(0, 3, 110, 4.6, 8, 0.8), ball: { t: 0, hide: true } },
      { footprints: false, cap: 'No sliding tackles', txt: 'In young children\'s games, win the ball with the foot and stay on your feet. No hard contact.', dur: 0.8, hold: 3.0, A: { pose: 'blockTackle' },
        marks: [lab('Stay on your feet', 0, 2.2, 3, 0.55)] },
      { footprints: false, cap: 'Goals must be fixed', txt: 'Goalposts must be anchored or weighted so they cannot fall. Never climb or hang on the crossbar.', dur: 0.8, hold: 3.2, A: { pose: 'point', x: -3, z: 3, face: 20 }, cam: camA(0, 0, 25, 11, 16),
        marks: [goal(0, -1.5, 180, 4, 1.9, 1.2), lab('Anchored goal', 0, 2.6, -1.5, 0.5)] },
      { footprints: false, cap: 'Water, rest and care', txt: 'Drink water often, rest when tired and play in the shade in hot weather. After a knock to the head: stop and see a doctor.', dur: 0.8, hold: 3.6, A: { pose: 'hands' }, cam: camA(0, 3, 30, 6, 14),
        marks: [lab('Drink and rest', 0, 2.2, 3, 0.55)] },
    ],
  },
];
export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
