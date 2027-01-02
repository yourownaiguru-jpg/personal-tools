import { POSES } from './poses.js';
// 3D lessons. Each lesson is a short animation made of steps. Court coordinates (metres):
// the near hoop is at the origin (x = 0, z = 0); x is across the court (the right of a player facing the hoop is +x);
// z runs away from the hoop, so a player at z = 5 looking at the hoop faces -z (face 0). Defenders face +z (face 180).
// Free-throw line z = 4.225. Key half-width 2.45. Three-point arc radius 6.75. Half-way line z = 12.425.
// A = you (the child, right-handed, blue), A2 / A3 = team-mates, B / B2 / B3 = opponents (red / purple), P = parent or referee.
// Ball: a player's `hold` attaches it ('two' hands, 'r' / 'l' on a palm, 'dribR' / 'dribL' dribbling).
// A step's `ball` is one flight (or a list; later ones use t: 'next'): from / to are [x, y, z] or 'A.two' (ball position of player A in that hold at that moment).

// ---- foot markers: show exactly where each foot lands. dot(x, z, pose, face, 'R' | 'L', n) puts a numbered disc under that foot
// (right = blue, left = orange) for a player standing at (x, z) in `pose`, turned to `face`. Used where the walking footprints
// would not tell the order of the feet (layup, pivot, slide, closeout).
const _BL = { rth: [0.05, -1, 0], rsh: [0, -1, 0.02], lth: [-0.05, -1, 0], lsh: [0, -1, 0.02] };
const FOOT = { R: '#2f7de1', L: '#f08a24' };
function ankle(pose, face, side) {
  const P = POSES[pose] || {}, k = side === 'R' ? 'r' : 'l', hx = side === 'R' ? 0.075 : -0.075;
  const th = P[k + 'th'] || _BL[k + 'th'], sh = P[k + 'sh'] || _BL[k + 'sh'];
  const v = [hx + th[0] * 0.33 + sh[0] * 0.31, th[1] * 0.33 + sh[1] * 0.31, th[2] * 0.33 + sh[2] * 0.31];
  const f = face * Math.PI / 180, c = Math.cos(f), s = Math.sin(f);
  return [v[0] * c + v[2] * s - s * 0.05, -v[0] * s + v[2] * c - c * 0.05];
}
const dot = (x, z, pose, face, side, n, label) => {
  const a = ankle(pose, face, side);
  return { t: 'disc', x: +(x + a[0]).toFixed(2), z: +(z + a[1]).toFixed(2), r: 0.11, c: FOOT[side], o: 0.9, label: label ?? `${n} ${side === 'R' ? 'right' : 'left'}`, ly: 0.3, ls: 0.26 };
};

const kid = (label, shirt, extra = {}) => ({ label, shirt, shorts: '#1d2a44', hair: '#2b1d14', ...extra });
const ACT = {
  A: kid('You', '#2563c9', { band: '#ffffff', labelBg: 'rgba(37,99,201,.92)' }),
  A2: kid('Team-mate', '#1fa67a', { hair: '#3a2416', ponytail: true, skin: '#c98d5f', labelBg: 'rgba(31,166,122,.92)' }),
  A3: kid('Team-mate', '#2aa5c9', { hair: '#1c1c1c', skin: '#efc29b', labelBg: 'rgba(42,165,201,.92)' }),
  B: kid('Opponent', '#d6453d', { skin: '#efc29b', hair: '#1c1c1c', shorts: '#4a1d1a', labelBg: 'rgba(214,69,61,.92)' }),
  B2: kid('Opponent', '#8e5bd6', { skin: '#b9774e', hair: '#111', ponytail: true, shorts: '#2e1d4a', labelBg: 'rgba(142,91,214,.92)' }),
  B3: kid('Opponent', '#e0861f', { skin: '#d8a27a', hair: '#3a2416', shorts: '#4a2c0c', labelBg: 'rgba(224,134,31,.92)' }),
  P: { label: 'Parent', shirt: '#2f6f4f', shorts: '#3b3b3b', hair: '#3a2a1c', scale: 1.2, skin: '#d99d6d', labelBg: 'rgba(47,111,79,.92)' },
  R: { label: 'Referee', shirt: '#222222', shorts: '#222222', hair: '#3a2a1c', scale: 1.2, skin: '#d99d6d', labelBg: 'rgba(40,40,40,.92)' },
};
const pick = (...ids) => Object.fromEntries(ids.map((i) => [i, ACT[i]]));

const o = (x, z, pose, face = 0, hold) => ({ x, z, pose, face, ...(hold ? { hold } : {}) });   // a player facing the hoop (attack)
const d = (x, z, pose, face = 180, hold) => ({ x, z, pose, face, ...(hold ? { hold } : {}) }); // a player facing away from the hoop (defence)
const fa = (x0, z0, x1, z1) => Math.round(Math.atan2(-(x1 - x0), -(z1 - z0)) * 180 / Math.PI); // the face angle that looks from (x0,z0) to (x1,z1)
const arcPts = (r, a0, a1, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [+(r * Math.sin(a)).toFixed(2), +(r * Math.cos(a)).toFixed(2)]; });
// a pivot: the left foot stays at (px, pz) while the body turns to `face`
const piv = (px, pz, face, pose = 'pivotOut', hold = 'two', lx = -0.16, lz = -0.06) => {
  const f = face * Math.PI / 180;
  return { x: +(px - (lx * Math.cos(f) + lz * Math.sin(f))).toFixed(3), z: +(pz - (-lx * Math.sin(f) + lz * Math.cos(f))).toFixed(3), face, pose, ...(hold ? { hold } : {}) };
};

const C = { out: '#e4572e', good: '#1fa64a', blue: '#2b6cb0', gold: '#f3c13a', purple: '#8e5bd6', white: '#ffffff' };
const RIM = [0, 3.0, 0];          // ball just inside the ring
const DROP = (x, z) => ({ shape: 'fall', t: 'next', to: [x, 0.12, z], len: 1.0 });
const SWISH = (from, apex = 1.2, len = 1.0, spin = 2, extra = {}) => [{ from, to: RIM, apex, len, spin, ...extra }, DROP(0.25, 1.6)];
const cursor = (x, z, label) => ({ t: 'disc', x, z, r: 0.35, c: C.gold, label, ly: 0.7 });
const FT = 4.225;

// close-ups of the hands on the ball (az: 0 = from behind the player when they face the hoop, 180 = from the front)
const H = (title, note, az, el, more = {}) => ({ title, note, on: 'ball', hands: 2, az, el, d: 0.95, at: [0, 0, 0], ...more });
const TIP = { h: 0.26, hit: 'blockJump', hitAt: 0.5, loadTime: 0.5 };
const SHOT = { h: 0.2, load: 'shootDip', hit: 'jumpShot', hitAt: 0.5, loadTime: 0.55, pose: ['shootFollow', { lean: 8 }] };
export const LESSONS = [
  // ------------------------------------------------------------------ COURT
  {
    id: 'court', title: 'Meet the court', cam: 'topFull', hoop: 3.05,
    blurb: 'The full court, the key, the free-throw line, the three-point line and the hoop.',
    actors: pick('A'),
    init: { A: o(0, 7, 'ready') },
    steps: [
      { cap: 'One big court', txt: 'A full court is 28 m long and 15 m wide, with a hoop at each end. Children usually play at one hoop, on a half court.', dur: 0.9, hold: 3.0,
        marks: [
          { t: 'arrow', pts: [[-8.8, -1.5], [-8.8, 26.4]], c: C.blue, label: '28 m long', ly: 0.6 },
          { t: 'arrow', pts: [[-7.5, -3.2], [7.5, -3.2]], c: C.blue, label: '15 m wide', ly: 0.6 },
          { t: 'line', pts: [[-7.5, 12.425], [7.5, 12.425]], c: C.gold, w: 0.12 },
          { t: 'label', text: 'Half-way line', x: 6, y: 0.8, z: 12.4, s: 0.5 },
        ] },
      { cap: 'The key (the paint)', txt: 'The painted box in front of the hoop is the key. An attacker may not stay in it for more than 3 seconds in a row.', dur: 0.8, hold: 3.0, cam: 'top',
        marks: [{ t: 'zone', x0: -2.45, z0: -1.575, x1: 2.45, z1: FT, c: C.gold, o: 0.45, label: 'The key', ls: 0.55 }] },
      { cap: 'The free-throw line', txt: 'This line is 4.6 m from the backboard. You shoot free throws from here, and nobody can touch you.', dur: 1.0, hold: 3.0, cam: { at: [0, 1.0, 3.0], d: 9, az: 150, el: 18 },
        A: o(0, FT + 0.2, 'freeThrowSet'),
        marks: [{ t: 'label', text: 'Free-throw line', x: 2.7, y: 0.8, z: FT, s: 0.5 }, { t: 'line', pts: [[-2.45, FT], [2.45, FT]], c: C.gold, w: 0.14 }] },
      { cap: 'The three-point line', txt: 'A shot from behind this curve is worth 3 points. Stand with BOTH feet behind the line, or it only counts 2.', dur: 0.9, hold: 3.2, cam: 'top',
        A: o(3.6, 6.4, 'ready'),
        marks: [{ t: 'line', pts: [[-6.6, -1.575], [-6.6, 1.4], ...arcPts(6.75, -77.9, 77.9, 30).map(([x, z]) => [x, z]), [6.6, 1.4], [6.6, -1.575]], c: C.gold, w: 0.16 },
          { t: 'label', text: 'Behind the line = 3 points', x: 0, y: 0.9, z: 7.6, s: 0.55 }] },
      { cap: 'The hoop is 3.05 m high', txt: 'The ring is 3.05 m (10 feet) above the floor for everyone playing the full game. A child is about 1.3 m tall.', hold: 3.0, cam: { at: [0, 1.6, 1.0], d: 8, az: 35, el: 8 },
        A: { ...o(0.6, 1.5, 'landStick'), jump: { h: 0.26, hit: 'reboundJump', hitAt: 0.5, loadTime: 0.4 } },
        marks: [{ t: 'label', text: 'Ring: 3.05 m', x: -1.5, y: 3.2, z: 0, s: 0.55 }] },
      { cap: 'Kids: a lower hoop and a smaller ball', txt: 'Mini-basketball uses a hoop at 2.60 m and a size 5 ball. Under-8s can use a hoop as low as 2.4 m. Older players move up to a size 6 or 7 ball later. Ask your league.', hold: 3.4, cam: { at: [0, 1.6, 1.0], d: 8, az: 35, el: 8 },
        hoop: 2.6, A: { ...o(0.6, 1.5, 'landStick'), jump: { h: 0.26, hit: 'reboundJump', hitAt: 0.5, loadTime: 0.4 } },
        marks: [{ t: 'label', text: 'Mini hoop: 2.6 m', x: -1.5, y: 2.75, z: 0, s: 0.55 }, { t: 'ball', x: 1.6, z: 1.6, label: 'Size 5', ls: 0.4 }] },
    ],
  },

  // ------------------------------------------------------------------ TRIPLE THREAT
  {
    id: 'triple', title: 'Triple threat and holding the ball', cam: { at: [0, 1.0, 4], d: 5.4, az: 145, el: 12 },
    blurb: 'The ready position with the ball: you can shoot, pass or dribble.',
    actors: pick('A', 'A2'),
    init: { A: o(0, 5.2, 'chestSet', 0, 'two'), A2: o(4.2, 6.0, 'catchReady', 0) },
    steps: [
      { cap: 'Hold the ball with two hands', txt: 'Spread your fingers wide. Hold the ball with the finger pads, not the palms. Keep it in front of your chest.', dur: 0.8, hold: 3.0, cam: { at: [0, 1.0, 4], d: 4.2, az: 160, el: 10 },
        A: o(0, 5.2, 'chestSet', 0, 'two'), hand: H('Hands on the sides, a little behind', 'Finger pads, not palms', -25, 20, { big: true }) },
      { cap: 'Triple threat: ball on your hip', txt: 'Bend your knees. Put the ball by your shooting-side hip. Now you can shoot, pass or dribble.', dur: 1.0, hold: 3.2, cam: { at: [0, 1.0, 4], d: 5, az: 70, el: 8 },
        A: o(0, 5.2, 'tripleThreat') },
      { cap: 'Head up, eyes on the hoop', txt: 'Look at the hoop and your team-mates, never at the ball. A defender cannot guess what you will do.', dur: 0.6, hold: 3.0, cam: { at: [0, 1.0, 4], d: 5.4, az: 145, el: 12 },
        marks: [{ t: 'label', text: 'Eyes up', x: 0.6, y: 1.9, z: 5.2, s: 0.45 }] },
      { cap: 'Threat 1: shoot', txt: 'If you are open and close enough, bring the ball up and shoot.', dur: 1.0, hold: 1.6, cam: { at: [0, 1.4, 3], d: 7, az: 60, el: 10 },
        A: { pose: 'shootSet', hold: 'r' }, hand: H('One hand under, one at the side', '', 20, -8), marks: [{ t: 'label', text: 'Shoot', x: 0.8, y: 2.1, z: 5.2, s: 0.5 }] },
      { cap: 'Threat 2: pass', txt: 'If a team-mate is open, make a quick chest pass.', dur: 0.8, hold: 2.0, cam: { at: [2, 1.0, 5.5], d: 8, az: 50, el: 14 },
        A: { pose: 'chestPass', hold: 'two' }, A2: { pose: 'catchReady' },
        ball: { from: 'A.two', to: 'A2.two', apex: 0.2, len: 0.6 },
        marks: [{ t: 'label', text: 'Pass', x: 1.4, y: 2.1, z: 5.2, s: 0.5 }] },
      { cap: 'Threat 3: dribble', txt: 'If nobody is open, drive past your defender with a strong dribble.', dur: 1.0, hold: 2.6, cam: { at: 'A', d: 6, az: 40, el: 10 },
        A: { x: 0, z: 4.0, pose: 'dribbleRun', hold: 'dribR' }, A2: { pose: 'ready' },
        marks: [{ t: 'label', text: 'Dribble', x: 0.8, y: 2.1, z: 4.2, s: 0.5 }] },
    ],
  },

  // ------------------------------------------------------------------ DRIBBLE
  {
    id: 'dribble', title: 'Dribbling', cam: { at: [0, 0.8, 6], d: 4.6, az: 90, el: 6 },
    blurb: 'Finger-pad dribble, head up, knees bent, and the other arm as a guard.',
    actors: pick('A'),
    init: { A: o(0, 6, 'dribbleStand', 0, 'dribR') },
    steps: [
      { cap: 'Fingertips, not the palm', txt: 'Spread your fingers and push the ball with the finger pads. A palm slap sends the ball in a random direction.', dur: 0.6, hold: 3.4, cam: { at: [0.3, 0.6, 6], d: 3.2, az: 80, el: 6 },
        A: o(0, 6, 'dribbleStand', 0, 'dribR'), hand: { title: 'Finger pads push the ball', note: 'The palm stays off', on: 'ball', az: 60, el: 38, d: 1.25, at: [0, 0.06, 0], big: true } },
      { cap: 'Bend your knees, bend your waist', txt: 'Stand like you are about to sit on a chair. A low dribble is hard to steal.', dur: 0.7, hold: 3.2, cam: { at: [0, 0.8, 6], d: 4.6, az: 90, el: 6 },
        A: o(0, 6, 'dribbleStand', 0, 'dribR') },
      { cap: 'Push the ball down, wait for it to come back', txt: 'Your wrist and fingers push. The ball bounces up to your hip. Keep the bounce at about waist height.', dur: 0.6, hold: 3.6, cam: { at: [0, 0.8, 6], d: 4.2, az: 55, el: 8 },
        marks: [{ t: 'label', text: 'Push, catch, push', x: 0.9, y: 1.6, z: 6, s: 0.45 }] },
      { cap: 'Eyes up!', txt: 'Look at the hoop or at a parent who holds up fingers. Say how many fingers you see while you dribble.', dur: 0.6, hold: 3.2, cam: { at: [0, 1.0, 4], d: 6, az: 160, el: 12 },
        marks: [{ t: 'label', text: 'Head up', x: 0.7, y: 1.95, z: 6, s: 0.45 }] },
      { cap: 'Walk and dribble: step, bounce, step', txt: 'Step 1: right foot and push the ball. Step 2: left foot and push again. Push the ball a little in front, as you walk, then jog. Keep the same finger-pad touch and bend your knees.', dur: 2.4, hold: 1.2, cam: { at: 'A', d: 7, az: 50, el: 14 },
        A: o(0, 2.4, 'dribbleRun', 0, 'dribR'),
        marks: [{ t: 'arrow', pts: [[0.8, 6], [0.8, 2.8]], c: C.out, w: 0.1 }] },
      { cap: 'Use the other arm as a guard', txt: 'Put your free arm and body between the ball and a defender. This is called protecting the ball.', dur: 1.0, hold: 3.2, cam: { at: 'A', d: 5, az: 40, el: 10 },
        A: o(0, 2.4, 'dribbleProtect', 0, 'dribR') },
    ],
  },

  // ------------------------------------------------------------------ CROSSOVER
  {
    id: 'crossover', title: 'Both hands and change of direction', cam: { at: [0, 0.8, 6], d: 5.4, az: 160, el: 10 },
    blurb: 'Dribble with the left as well as the right, and switch hands low and in front.',
    actors: pick('A', 'B'),
    init: { A: o(0, 6.5, 'dribbleR', 0, 'dribR'), B: { x: -5, z: 9, pose: 'stand', face: 0 } },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [-0.1, 0.7, 6.3], d: 4.2, az: 205, el: 8 }, steps: [
      { of: 'init', dur: 0.6, hold: 1.0, say: 'Right hand, low' },
      { of: 1, dur: 0.35, hold: 0.3, say: 'Push it across', ball: { t: 0, from: 'A.rt', to: 'A.lt', shape: 'bounce', bounceAt: 0.5, len: 0.6 } },
      { of: 2, dur: 0.45, hold: 1.0, say: 'Left hand, and go' },
    ] },
    steps: [
      { cap: 'Right hand first', txt: 'Dribble with your right hand. The ball is outside your right foot, with your left foot a little ahead.', dur: 0.6, hold: 3.0, cam: { at: [0, 0.8, 6], d: 5, az: 130, el: 10 },
        A: o(0, 6.5, 'dribbleR', 0, 'dribR') },
      { cap: 'Low and in front', txt: 'To switch hands, push the ball low across the front of your body, below your knees, so a defender cannot reach it.', dur: 0.7, hold: 1.5, cam: { at: [0, 0.6, 6], d: 4.4, az: 150, el: 12 },
        A: o(0, 6.5, 'crossMid'), ball: { t: 0, from: 'A.rt', to: 'A.lt', shape: 'bounce', bounceAt: 0.5, len: 1.1 },
        marks: [{ t: 'arrow', pts: [[0.45, 6.3], [-0.45, 6.3]], c: C.out, y: 0.25, w: 0.09 }] },
      { cap: 'Now the left hand', txt: 'Step 1: push off and step to the left with the LEFT foot as the ball crosses. Step 2: the RIGHT foot follows, and you keep dribbling with the left hand. Bend your knees.', foot: [{ f: 'L', n: 1, say: 'steps to the left' }, { f: 'R', n: 2, say: 'follows' }], dur: 2, hold: 3.0, cam: { at: [0, 0.8, 6], d: 5, az: 200, el: 10 },
        A: o(-0.4, 6.2, 'dribbleL', 0, 'dribL') },
      { cap: 'A defender is coming', txt: 'When a defender comes close, turn your body sideways and dribble on the far side from them.', dur: 1.0, hold: 3.0, cam: { at: [0, 0.9, 5], d: 9, az: 70, el: 14 },
        A: o(-0.4, 6.2, 'dribbleProtect', 0, 'dribR'), B: d(-0.1, 5.0, 'defStance'),
        marks: [{ t: 'label', text: 'Body between ball and defender', x: 0.6, y: 2.2, z: 5.6, s: 0.42 }] },
      { cap: 'Change direction', txt: 'Push the ball low across. Step 1: a quick long step of the foot on the side you are going to, past the defender. Step 2: a second step and speed up. Change of pace and direction beats a defender.', dur: 1.2, hold: 2.4, cam: { at: [1, 0.9, 4], d: 9, az: 25, el: 25 },
        A: o(1.7, 3.8, 'dribbleRun', 0, 'dribR'), B: d(-0.1, 4.6, 'defSlideL', 180) ,
        marks: [{ t: 'arrow', pts: [[-0.3, 6.1], [-0.2, 5.5], [1.6, 3.9]], c: C.out, w: 0.1 }] },
      { cap: 'Practise slowly', txt: 'Cross the ball 10 times with each hand, slowly, with your head up. Speed comes later.', dur: 0.8, hold: 2.8, cam: { at: [0, 0.8, 6], d: 5.4, az: 160, el: 10 },
        A: o(0, 6.5, 'dribbleStand', 0, 'dribR'), B: { x: -4, z: 9, pose: 'stand', face: 0 } },
    ],
  },

  // ------------------------------------------------------------------ CHEST PASS
  {
    id: 'chest', title: 'Chest pass and catch', cam: { at: [0, 1.0, 7], d: 7, az: 90, el: 8 },
    blurb: 'Two hands, step, push, thumbs down. And a catch with soft hands.',
    actors: pick('A', 'A2'),
    init: { A: o(0, 9, 'chestSet', 0, 'two'), A2: d(0, 5, 'catchReady', 180) },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0, 1, 7], d: 6.2, az: 90, el: 7 }, steps: [
      { of: 'init', dur: 0.5, hold: 0.4, say: 'Ball at your chest' },
      { of: 2, dur: 0.35, hold: 0, say: 'Step and push' },
      { of: 3, dur: 0.1, hold: 0.75, say: 'Thumbs down', ball: { from: 'A.two', to: 'A2.two', apex: 0.15, len: 0.6, t: 0 } },
      { of: 4, dur: 0.35, hold: 0.6, say: 'Soft hands to catch' },
    ] },
    steps: [
      { cap: 'Ball at your chest, elbows in', txt: 'Hold the ball with two hands at your chest. Your elbows are close to your body, not flapping out.', dur: 0.8, hold: 3.0, cam: { at: [0, 1.0, 7], d: 7, az: 90, el: 8 },
        A: o(0, 9, 'chestSet', 0, 'two'), hand: H('Thumbs behind the ball', 'Fingers spread on both sides', 0, 12) },
      { cap: 'Show a target', txt: 'The receiver shows two hands at chest height, like a basket, and calls "Here!". Fingers are spread.', dur: 0.7, hold: 3.0, A2: d(0, 5, 'catchReady') },
      { cap: 'Step and push', txt: 'Step towards your team-mate and push the ball straight out. Straighten your arms.', dur: 0.8, hold: 1.2, A: o(0, 8.8, 'chestPass', 0, 'two') },
      { cap: 'Thumbs down at the end', txt: 'At the end of the push, turn your thumbs down and spread your fingers. This gives a nice straight pass.', dur: 0.5, hold: 2.0,
        ball: { from: 'A.two', to: 'A2.two', apex: 0.15, len: 0.9, t: 0 }, cam: { at: [0, 1.0, 7], d: 6.5, az: 90, el: 8 } },
      { cap: 'Catch with soft hands', txt: 'Reach for the ball, catch with your fingers, then pull it to your chest to take the speed out. Never "stab" at it.', dur: 0.8, hold: 2.8, cam: { at: [0, 1.0, 5], d: 5, az: 40, el: 8 },
        A2: { pose: 'chestSet', hold: 'two' } },
      { cap: 'Pass it back', txt: 'Now step and pass it back. Keep a steady rhythm: catch, chest, step, push.', dur: 0.8, hold: 2.4, cam: { at: [0, 1.0, 7], d: 7, az: 90, el: 8 },
        A2: d(0, 5, 'chestPass', 180, 'two'), A: { pose: 'catchReady' }, ball: { from: 'A2.two', to: 'A.two', apex: 0.15, len: 0.9 } },
    ],
  },

  // ------------------------------------------------------------------ OTHER PASSES
  {
    id: 'passes', title: 'Bounce pass and overhead pass', cam: { at: [0, 1.0, 7], d: 7.5, az: 90, el: 8 },
    blurb: 'When to use each pass, and where the ball should bounce.',
    actors: pick('A', 'A2', 'B'),
    init: { A: o(0, 9, 'chestSet', 0, 'two'), A2: d(0, 5, 'catchLow', 180), B: { x: -6, z: 9, pose: 'stand', face: 0 } },
    steps: [
      { cap: 'Bounce pass: under a defender\'s arms', txt: 'When a defender has their hands up, bounce the ball past them. Push the ball down and out, towards the floor.', dur: 1.0, hold: 1.0, cam: { at: [0, 1.0, 7], d: 7.5, az: 90, el: 10 },
        B: d(0, 7.1, 'defStanceUp'), A: o(0, 9, 'bouncePass', 0, 'two'), A2: d(0, 5, 'catchLow', 180) },
      { cap: 'Bounce it two-thirds of the way', txt: 'Aim for a spot about two-thirds of the way to your team-mate. The ball then comes up to their waist.', dur: 0.5, hold: 2.6,
        ball: { t: 0, from: 'A.two', to: 'A2.two', shape: 'bounce', bounceAt: 0.66, len: 1.0 },
        marks: [{ t: 'disc', x: 0, z: 6.35, r: 0.3, c: C.gold, label: 'Bounce here', ly: 0.7 }] },
      { cap: 'Catch it low', txt: 'The receiver bends the knees and catches with two hands at the waist, fingers pointing down.', dur: 0.6, hold: 2.6, A2: { pose: 'chestSet', hold: 'two' }, B: d(0, 7.1, 'defStanceUp') },
      { cap: 'Overhead pass: over a short defender', txt: 'Hold the ball above your head with two hands. Step and throw it forward with both arms, snapping your wrists.', dur: 1.0, hold: 1.4, cam: { at: [0, 1.4, 7], d: 7.5, az: 90, el: 8 },
        A: o(0, 9, 'ballOver', 0, 'two'), A2: d(0, 5, 'catchHigh', 180), B: d(0, 7.4, 'defStance') },
      { cap: 'Release high, hands finish forward', txt: 'The ball goes up and over the defender\'s hands. Use it for long passes and when you are guarded closely.', dur: 0.7, hold: 2.6, A: o(0, 8.8, 'overheadPass', 0, 'two'),
        ball: { from: 'A.two', to: 'A2.two', apex: 0.9, len: 1.1 } },
      { cap: 'Which pass?', txt: 'Chest pass: open and close. Bounce pass: a defender is in the way. Overhead pass: a long or high pass. Always pass to the hands away from the defender.', dur: 0.6, hold: 3.4, cam: 'top', A2: { pose: 'chestSet', hold: 'two' },
        marks: [{ t: 'label', text: 'Pass AWAY from the defender', x: 0, y: 1.0, z: 7.8, s: 0.5 }] },
    ],
  },

  // ------------------------------------------------------------------ SHOOTING
  {
    id: 'shoot', title: 'Shooting form: BEEF', cam: { at: [0, 1.2, 3.5], d: 5.2, az: 115, el: 8 },
    blurb: 'Balance, Eyes, Elbow, Follow-through. One simple shot, one simple word.',
    actors: pick('A'),
    init: { A: o(0, 3.6, 'shootSet', 0, 'r') },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0, 1.3, 3.0], d: 5.2, az: 85, el: 6 }, trace: 'rHand', pathFrom: 1, pathTo: 2, steps: [
      { of: 'init', dur: 0.5, hold: 0.4, say: 'Balance, eyes on the ring' },
      { of: 4, dur: 0.45, hold: 0.05, say: 'Bend' },
      { of: 5, hold: 0.1, say: 'Rise and shoot' },
      { of: 6, dur: 0.3, hold: 1.8, say: 'Hold your finish' },
    ] },
    steps: [
      { cap: 'B is for Balance', txt: 'Feet shoulder-width apart, shooting-side foot a little in front. Knees bent, weight on the balls of your feet.', dur: 0.8, hold: 3.0, cam: { at: [0, 0.5, 3.5], d: 4.6, az: 165, el: 16 },
        A: o(0, 3.6, 'shootSet', 0, 'r'), marks: [{ t: 'label', text: 'B: Balance', x: 0.9, y: 0.45, z: 3.6, s: 0.5 }] },
      { cap: 'Hands on the ball', txt: 'Shooting hand under and behind the ball, fingers spread, with a small gap under the palm. The other hand only steadies it from the side, thumb pointing up.', dur: 0.6, hold: 3.2, cam: { at: [0, 1.1, 3.5], d: 4.8, az: 150, el: 8 }, hand: H('Shooting hand under, guide hand beside', 'Finger pads; gap under the palm', 15, -6, { big: true }) },
      { cap: 'E is for Eyes', txt: 'Look at the front of the ring from the moment you get the ball until it goes in. Eyes on the target.', dur: 0.6, hold: 3.0, cam: { at: [0, 1.5, 3.5], d: 5.2, az: 12, el: 10 },
        marks: [{ t: 'label', text: 'E: Eyes on the ring', x: 0.9, y: 2.0, z: 3.4, s: 0.5 }] },
      { cap: 'E is for Elbow', txt: 'Your elbow sits under the ball and points at the hoop, making an "L". The guide hand rests on the side and does not push.', dur: 0.6, hold: 3.2, cam: { at: [0, 1.2, 3.5], d: 5, az: 100, el: 8 },
        marks: [{ t: 'label', text: 'E: Elbow under the ball', x: 0, y: 2.0, z: 3.6, s: 0.5 }] },
      { cap: 'Bend, then rise', txt: 'Dip your knees and bring the ball to your chest. Then push up with your legs. The power comes from the legs.', dur: 0.9, hold: 2.0, cam: { at: [0, 1.2, 3.5], d: 5, az: 90, el: 8 },
        A: o(0, 3.6, 'shootDip', 0, 'r') },
      { cap: 'F is for Follow-through', txt: 'Straighten your arm and flick your wrist, like putting your hand in a cookie jar. Your fingers point at the ring.', hold: 1.8, cam: { at: [0, 1.8, 1.8], d: 7, az: 80, el: 10 },
        A: { ...o(0, 3.6, 'shootFollow', 0, 'r'), jump: { h: 0.05, load: 'shootDip', hit: 'shootRelease', hitAt: 0.5, loadTime: 0.15, pose: 'shootFollow', dip: 0.02 } }, ball: SWISH('A.r', 1.3, 1.1, 2).map((b, i) => (i ? b : { ...b, t: 'hit' })),
        marks: [{ t: 'label', text: 'F: Follow-through', x: 0.9, y: 2.3, z: 3.5, s: 0.5 }] },
      { cap: 'Hold your finish until it lands', txt: 'Keep your arm up and wrist flopped until the ball goes in. Backspin and a high arc help the ball drop in softly.', dur: 0.8, hold: 3.4, cam: { at: [0, 1.8, 1.0], d: 8, az: 30, el: 10 },
        A: o(0, 3.6, 'shootFollow', 0, 'r'), marks: [{ t: 'label', text: 'Swish!', x: 0.5, y: 3.7, z: 0, s: 0.5, bg: 'rgba(31,166,74,.9)' }] },
      { cap: 'Jump shot (older kids): up, then shoot', txt: 'When the form is good without a jump: bend, push off both feet, and go straight up. Shoot at the top, not on the way up. Land where you took off. Younger kids stay with the small rise on the toes.', hold: 1.8, cam: { at: [0, 1.3, 3.2], d: 5.6, az: 90, el: 6 },
        A: { ...o(0, 3.6, 'shootFollow', 0, 'r'), jump: SHOT }, ball: [{ from: 'A.r', t: 'hit', to: RIM, apex: 1.2, len: 1.05, spin: 2 }, DROP(0.25, 1.6)] },
      { cap: 'Land soft: toes, heels, knees', txt: 'Both feet land together, toes first. The knees bend over the toes, and the arm is still up. If you hear a thump, jump lower.', dur: 0.7, hold: 2.4, cam: { at: [0, 0.7, 3.5], d: 3.8, az: 120, el: 8 }, A: o(0, 3.6, 'landStick', 0, 'none') },
      { cap: '✗ Not like this: stiff legs', txt: 'Landing with straight knees and flat feet jars the knees and the back.', hold: 1.8, bad: true, cam: { at: [0, 0.7, 3.5], d: 3.8, az: 120, el: 8 }, ball: { t: 0, hide: true },
        A: { ...o(0, 3.6, 'stand'), jump: { h: 0.16, air: 'jumpUp', stiff: true } } },
    ],
  },

  // ------------------------------------------------------------------ FREE THROW
  {
    id: 'freethrow', title: 'The free throw', cam: { at: [0, 1.4, 3], d: 7.5, az: 20, el: 14 },
    blurb: 'A routine, a deep breath and the same shot every time.',
    actors: pick('A', 'B', 'B2', 'A2'),
    init: { A: o(0, FT + 0.3, 'freeThrowSet', 0, 'r'), B: o(-2.0, 1.4, 'defStance', 0), B2: o(2.0, 1.4, 'defStance', 0), A2: o(-2.0, 2.8, 'defStance', 0) },
    steps: [
      { cap: 'Toes behind the line', txt: 'Stand with your feet behind the free-throw line, in the middle of the key, and do not step over it until the ball touches the ring.', dur: 0.9, hold: 3.0, cam: { at: [0, 0.8, 3.8], d: 6.5, az: 20, el: 16 },
        A: o(0, FT + 0.3, 'freeThrowSet', 0, 'r'), marks: [{ t: 'line', pts: [[-1.2, FT], [1.2, FT]], c: C.gold, w: 0.14 }] },
      { cap: 'Step 1: bounce and breathe', txt: 'Bounce the ball two or three times the same way every time. Take one slow breath in and out.', dur: 0.8, hold: 3.0, cam: { at: [0, 1.0, 4], d: 5.5, az: 20, el: 12 },
        A: o(0, FT + 0.3, 'dribbleStand', 0, 'dribR') },
      { cap: 'Step 2: set and look', txt: 'Bend your knees, put the ball in your shooting pocket, look at the front of the ring. Say the same word to yourself each time.', dur: 0.9, hold: 3.0,
        A: o(0, FT + 0.3, 'freeThrowSet', 0, 'r') },
      { cap: 'Step 3: shoot with a smooth rise', txt: 'Bend, rise and flick with the legs, arm and wrist as one smooth movement. A high arc is best.', dur: 0.9, hold: 2.4, cam: { at: [0, 1.8, 2.4], d: 9, az: 80, el: 10 },
        A: o(0, FT + 0.3, 'shootRelease', 0, 'r'), ball: SWISH('A.r', 1.4, 1.2, 2) },
      { cap: 'Who stands where?', txt: 'Players line up beside the key and wait. They may not step into the key until the ball leaves the shooter\'s hands. 5 seconds to shoot (in kids\' games, be kind).', dur: 0.6, hold: 3.6, cam: 'top',
        marks: [{ t: 'zone', x0: -2.45, z0: -1.575, x1: -1.3, z1: FT, c: C.out, o: 0.25 }, { t: 'zone', x0: 1.3, z0: -1.575, x1: 2.45, z1: FT, c: C.out, o: 0.25 },
          { t: 'label', text: 'Wait on the key lines', x: 0, y: 1.0, z: 1.8, s: 0.5 }] },
      { cap: 'Each free throw is worth 1 point', txt: 'Free throws are awarded after some fouls. Practise them every session: 10 shots, the same routine, and write down your score.', dur: 0.6, hold: 3.2, cam: { at: [0, 1.4, 3], d: 7.5, az: 20, el: 14 },
        A: o(0, FT + 0.3, 'shootFollow', 0, 'r') },
    ],
  },

  // ------------------------------------------------------------------ LAYUP
  {
    id: 'layup', title: 'Right-hand layup', cam: { at: [1.5, 1.2, 3], d: 8, az: 25, el: 25 },
    blurb: 'Step 1 right foot, Step 2 left foot, jump, right knee and hand up, ball on the backboard.',
    actors: pick('A'),
    init: { A: o(3.6, 8, 'dribbleRun', fa(3.6, 8, 2.4, 5), 'dribR') },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [1.5, 1.3, 2.9], d: 8, az: 65, el: 12 }, steps: [
      { of: 0, dur: 0.9, hold: 0.25, say: 'Come in from the side' },
      { of: 1, dur: 0.35, hold: 0, say: 'Catch with two hands' },
      { of: 2, dur: 0.3, hold: 0, say: 'Right foot' },
      { of: 3, dur: 0.3, hold: 0, say: 'Left foot' },
      { of: 4, hold: 0.3, say: 'Jump, knee up, ball to the board' },
      { of: 5, dur: 0.35, hold: 1.0, say: 'Soft landing' },
    ] },
    steps: [
      { cap: 'Come in from the right side', txt: 'Dribble in from the right side with your right hand, heading for the hoop. Run: the numbered footprints show every running step.', dur: 1.8, hold: 0.8, cam: { at: [2.4, 0.8, 5.5], d: 10, az: 20, el: 30 },
        A: o(2.4, 5.6, 'dribbleRun', fa(2.4, 5.6, 1.8, 3.0), 'dribR'), marks: [{ t: 'arrow', pts: [[3.6, 8], [2.4, 5.4], [1.8, 3.4]], c: C.out, w: 0.1 }] },
      { cap: 'Catch the ball with two hands', txt: 'On your last dribble, catch the ball with two hands. Now you have exactly two steps. Count them out loud: "one, two, up".', dur: 0.7, hold: 2.4, footprints: false, cam: { at: [1.8, 1.0, 3.2], d: 6, az: 60, el: 12 },
        A: o(1.9, 3.6, 'layupGather', fa(1.9, 3.6, 0.6, 0), 'two'), marks: [{ t: 'label', text: 'Catch, then 1, 2', x: 2.9, y: 0.7, z: 3.6, s: 0.42 }] },
      { cap: 'Step 1: RIGHT foot, a long step', txt: 'Step 1: take a long step forward on your RIGHT foot and land on the heel. Bend your knee. The ball stays in two hands at your hip.', foot: { f: 'R', n: 1, say: 'one long step', heel: true }, dur: 0.8, hold: 2.8, footprints: false, cam: { at: [1.4, 0.2, 2.4], d: 4.6, az: 65, el: 38 },
        A: o(1.5, 2.7, 'layupStep1', fa(1.5, 2.7, 0.5, 0), 'two'),
        marks: [dot(1.5, 2.7, 'layupStep1', fa(1.5, 2.7, 0.5, 0), 'R', 1), { t: 'label', text: 'Step 1: right foot', x: 2.6, y: 0.6, z: 2.4, s: 0.42 }] },
      { cap: 'Step 2: LEFT foot, push off', txt: 'Step 2: now step on your LEFT foot, a short strong step, and push the floor down. Your right knee starts to come up. Bend, then spring.', foot: { f: 'L', n: 2, say: 'short, strong step' }, dur: 0.8, hold: 2.8, footprints: false, cam: { at: [1.3, 0.2, 2.3], d: 4.6, az: 65, el: 38 },
        A: o(1.15, 2.0, 'layupPlant', fa(1.15, 2.0, 0.3, 0), 'two'),
        marks: [dot(1.5, 2.7, 'layupStep1', fa(1.5, 2.7, 0.5, 0), 'R', 1), dot(1.15, 2.0, 'layupPlant', fa(1.15, 2.0, 0.3, 0), 'L', 2), { t: 'label', text: 'Step 2: left foot', x: 2.2, y: 0.6, z: 1.9, s: 0.42 }] },
      { cap: 'Jump up, knee high, ball to the board', txt: 'Jump UP, not forward, off the LEFT foot. Drive the right knee up, like climbing a big stair, and reach up with the right arm. Lay the ball softly on the top corner of the small square. Land on both feet.', foot: [{ f: 'L', say: 'pushes off, right knee up', off: true }, { f: 'B', say: 'land together' }], hold: 2.0, footprints: false, cam: { at: [0.8, 1.5, 1.2], d: 6.4, az: 65, el: 8 },
        A: { ...o(0.5, 0.75, 'layupLand', 0, 'r'), jump: { h: 0.3, off: 'L', land: 'both', load: ['layupPlant', { lean: 10 }], air: 'layupDrive', hit: 'layupRelease', hitAt: 0.5, pose: 'layupLand', run: true, loadTime: 0.16, turn: 0 } },
        ball: [{ from: 'A.r', t: 'hit', to: [0, 3.35, -0.34], apex: 0.3, len: 0.45 }, { t: 'next', to: RIM, apex: 0.1, len: 0.35 }, DROP(0.3, 1.2)],
        marks: [dot(1.15, 2.0, 'layupPlant', fa(1.15, 2.0, 0.3, 0), 'L', 2, 'Jump off this foot'), { t: 'label', text: 'Aim for the square', x: -0.1, y: 3.95, z: -0.2, s: 0.42 }] },
      { cap: 'Land on two feet, bend your knees', txt: 'Land on both feet together, toes first, and let your knees bend over your toes. Then get ready for the rebound.', foot: { f: 'B', say: 'toes first, knees bend', still: true }, dur: 0.8, hold: 3.0, footprints: false, cam: { at: [0.5, 0.9, 0.9], d: 5, az: 75, el: 10 },
        A: o(0.5, 0.75, 'landStick', 0, 'none') },
      { cap: 'The whole thing from above', txt: 'Run, catch, Step 1 RIGHT, Step 2 LEFT, jump. Say "right, left, up" as you do it.', dur: 1.0, hold: 3.4, cam: 'top', footprints: false,
        marks: [dot(1.5, 2.7, 'layupStep1', fa(1.5, 2.7, 0.5, 0), 'R', 1), dot(1.15, 2.0, 'layupPlant', fa(1.15, 2.0, 0.3, 0), 'L', 2), { t: 'arrow', pts: [[3.6, 7], [1.9, 3.6], [1.5, 2.7], [1.15, 2.0], [0.85, 1.0]], c: C.out, w: 0.07, label: 'Right, left, up', ly: 0.6 }] },
      { cap: 'Left side: do the mirror', txt: 'From the left, use your left hand and jump off your RIGHT foot. Steps: Step 1 LEFT foot, Step 2 RIGHT foot, jump. "Right-left" on the right side, "left-right" on the left.', dur: 1.0, hold: 3.4, cam: 'top', footprints: false,
        marks: [{ t: 'arrow', pts: [[3.6, 7], [1.8, 3.4], [0.9, 1.0]], c: C.out, w: 0.1, label: 'Right side: R, L, jump', ly: 0.5 }, { t: 'arrow', pts: [[-3.6, 7], [-1.8, 3.4], [-0.9, 1.0]], c: C.blue, w: 0.1, label: 'Left side: L, R, jump', ly: 0.5 }] },
    ],
  },

  // ------------------------------------------------------------------ FOOTWORK
  {
    id: 'footwork', title: 'Jump stop and pivot', cam: { at: [0.5, 0.9, 6], d: 5.5, az: 50, el: 16 },
    blurb: 'Stop on two feet (hop, land together, bend), then pivot step by step without travelling.',
    actors: pick('A', 'B'),
    init: { A: o(0.5, 10.4, 'carryRun', 0, 'two'), B: d(0.5, 4.8, 'defStance') },
    steps: [
      { cap: 'Run and catch the ball', txt: 'You run and catch the ball on the move. The numbered footprints show your running steps: 1, 2, 3, 4.', dur: 1.8, hold: 0.4, cam: { at: [0.5, 0.9, 8.6], d: 6.5, az: 70, el: 16 },
        A: o(0.5, 8.2, 'carryRunB', 0, 'two'), B: d(0.5, 4.8, 'defStance', 180) },
      { cap: 'Step 1: hop with both feet off the floor', txt: 'Step 1: hop! Push off the LEFT foot, get both feet off the floor, and keep the ball tight in two hands.', foot: [{ f: 'L', say: 'pushes off', off: true }, { f: 'B', say: 'hop, land together' }], hold: 1.0, footprints: false, cam: { at: [0.5, 0.9, 7.4], d: 5, az: 90, el: 8 },
        A: { ...o(0.5, 7.0, 'jumpStop', 0, 'two'), jump: { h: 0.08, off: 'L', land: 'both', air: 'jumpStopAir', pose: 'jumpStop', run: true, loadTime: 0.16 } } },
      { cap: 'Step 2: land on BOTH feet together, bend', txt: 'Step 2: land on both feet at the same time, wide, and bend your knees. You should hear one "thud", not two.', foot: { f: 'B', say: 'together: one thud', still: true }, dur: 0.8, hold: 2.8, footprints: false, cam: { at: [0.5, 0.8, 6.8], d: 4.8, az: 70, el: 10 },
        A: o(0.5, 7.0, 'jumpStop', 0, 'two'), marks: [dot(0.5, 7.0, 'jumpStop', 0, 'R', 1, 'Right lands'), dot(0.5, 7.0, 'jumpStop', 0, 'L', 1, 'Left lands')] },
      { cap: 'Or: the one-two stop (stride stop)', txt: 'Step 1: your LEFT foot lands first. Step 2: your RIGHT foot lands next. Now the LEFT foot is your pivot foot.', foot: { f: 'L', n: 1, say: 'lands first' }, dur: 0.8, hold: 2.8, footprints: false, cam: { at: [0.5, 0.8, 6.0], d: 5.2, az: 80, el: 10 },
        A: o(0.5, 6.4, 'strideA', 0, 'two'),
        marks: [dot(0.5, 6.4, 'strideA', 0, 'L', 1)] },
      { cap: 'Step 2: right foot lands, bend', txt: 'Step 2: your RIGHT foot lands. Bend your knees. Both feet are planted: your LEFT foot is the pivot foot now.', foot: { f: 'R', n: 2, say: 'lands next, bend' }, dur: 0.8, hold: 2.8, footprints: false, cam: { at: [0.5, 0.8, 6.0], d: 5.2, az: 80, el: 10 },
        A: o(0.5, 6.4, 'strideB', 0, 'two'),
        marks: [dot(0.5, 6.4, 'strideA', 0, 'L', 1), dot(0.5, 6.4, 'strideB', 0, 'R', 2)] },
      { cap: 'Pick one pivot foot', txt: 'Choose your LEFT foot as the pivot foot. It must stay on the spot. The other foot can step anywhere.', foot: { f: 'L', say: 'pivot foot, glued down', still: true }, dur: 0.8, hold: 3.0, footprints: false,
        marks: [{ t: 'disc', x: 0.34, z: 6.6, r: 0.18, c: C.out, label: 'Pivot foot', ly: 0.5 }] },
      { cap: 'Pivot step 1: right foot steps round', txt: 'Step 1: keep the LEFT foot glued to the floor. Step your RIGHT foot back and round, and turn your body to shield the ball. Bend your knees.', foot: [{ f: 'R', n: 1, say: 'steps back and round' }, { f: 'L', say: 'stays, only turns', still: true }], dur: 0.9, hold: 2.6, footprints: false, cam: { at: [0.2, 0.9, 6.4], d: 6, az: 120, el: 40 },
        A: { ...piv(0.0, 6.6, 55) },
        marks: [{ t: 'disc', x: 0.0, z: 6.6, r: 0.16, c: C.out, label: 'Pivot foot stays here', ly: 0.5 }, dot(piv(0.0, 6.6, 55).x, piv(0.0, 6.6, 55).z, 'pivotOut', 55, 'R', 1)] },
      { cap: 'Pivot step 2: turn to face the hoop', txt: 'Step 2: step your RIGHT foot round again until you face the hoop. The LEFT foot has not moved. Now you are in the triple-threat stance.', foot: [{ f: 'R', n: 2, say: 'round again to the hoop' }, { f: 'L', say: 'has not moved', still: true }], dur: 0.9, hold: 2.6, footprints: false, cam: { at: [0.2, 0.9, 6.4], d: 6, az: 150, el: 30 },
        A: { ...piv(0.0, 6.6, 0, 'tripleThreat', 'two', -0.2, 0.02) }, marks: [{ t: 'disc', x: 0.0, z: 6.6, r: 0.16, c: C.out, label: 'Pivot foot: same spot', ly: 0.5 }] },
      { cap: 'Do not drag the pivot foot', txt: 'If you lift the pivot foot and then dribble again, or slide it, it is called travelling. Stay on the spot, then pass or dribble from the stance.', dur: 0.6, hold: 3.4, footprints: false, cam: { at: [0.5, 0.9, 6], d: 5.5, az: 50, el: 16 },
        A: { pose: 'tripleThreat' } },
    ],
  },

  // ------------------------------------------------------------------ DEFENCE
  {
    id: 'defence', title: 'Defensive stance and slides', cam: { at: [0, 1.0, 5], d: 9, az: 60, el: 14 },
    blurb: 'Low, wide, active hands, and slide: step with the lead foot, then bring the other foot, never crossing.',
    actors: pick('A', 'B'),
    init: { A: d(0, 4.4, 'defStance'), B: o(0, 6.4, 'dribbleR', 0, 'dribR') },
    steps: [
      { cap: 'The stance: low and wide', txt: 'Feet wider than your shoulders, knees bent, bottom low, back straight, head up. Hands out and ready. Sit in an invisible chair.', dur: 0.8, hold: 3.0, footprints: false, cam: { at: [0, 1.0, 4.4], d: 5.2, az: 100, el: 10 },
        A: d(0, 4.4, 'defStance'), marks: [{ t: 'label', text: 'Low and wide', x: 1.2, y: 1.7, z: 4.4, s: 0.45 }] },
      { cap: 'Stay between the ball and the hoop', txt: 'Your job is to stay between the attacker and the hoop, about an arm\'s length away.', dur: 0.7, hold: 3.0, cam: 'top', footprints: false,
        marks: [{ t: 'line', pts: [[0, 6.4], [0, 0]], c: C.out, w: 0.1 }, { t: 'label', text: 'Stay on this line', x: 1.3, y: 0.8, z: 3, s: 0.45 }] },
      { cap: 'Slide step 1: lead foot out', txt: 'The attacker goes to your left. Step 1: push off your RIGHT foot and step your LEFT foot out to the side. Stay low. Do not hop.', foot: { f: 'L', n: 1, say: 'lead foot, to the side' }, dur: 0.8, hold: 1.6, footprints: false, cam: { at: [0.8, 1.0, 5], d: 7.5, az: 70, el: 14 },
        B: o(0.6, 6.3, 'dribbleR', 0, 'dribR'), A: d(0.4, 4.5, 'slideStep1'),
        marks: [dot(0.4, 4.5, 'slideStep1', 180, 'L', 1), { t: 'arrow', pts: [[0, 4.1], [1.0, 4.1]], c: C.out, w: 0.1 }] },
      { cap: 'Slide step 2: other foot follows', txt: 'Step 2: slide your RIGHT foot after it, back to a wide stance. Never cross your feet. Step, slide: lead foot first, back foot second.', foot: { f: 'R', n: 2, say: 'slides in, no crossing' }, dur: 0.8, hold: 1.8, footprints: false, cam: { at: [0.8, 1.0, 5], d: 7.5, az: 70, el: 14 },
        B: o(1.0, 6.2, 'dribbleR', 0, 'dribR'), A: d(0.9, 4.5, 'slideStep2'),
        marks: [dot(0.4, 4.5, 'slideStep1', 180, 'L', 1), dot(0.9, 4.5, 'slideStep2', 180, 'R', 2), { t: 'arrow', pts: [[0, 4.1], [1.4, 4.1]], c: C.out, w: 0.1 }] },
      { cap: 'Slide, slide, slide', txt: 'Keep going: step, slide, step, slide. Count the steps: 1, 2, 3, 4 in the numbered footprints. Hands stay out, bottom stays low.', dur: 1.2, hold: 1.6, cam: { at: [0.8, 1.0, 5], d: 8.5, az: 70, el: 14 },
        B: o(1.6, 6.2, 'dribbleR', 0, 'dribR'), A: d(1.9, 4.5, 'defStance') },
      { cap: 'Now to the other side', txt: 'The attacker changes direction. Step 1: push off your LEFT foot and step your RIGHT foot out. Step 2: bring the LEFT foot after it. Chest stays facing the ball.', dur: 1.4, hold: 1.8, cam: { at: [0, 1.0, 5], d: 9, az: 60, el: 14 },
        B: o(-1.6, 6.0, 'dribbleL', 0, 'dribL'), A: d(-1.5, 4.5, 'defSlideR') },
      { cap: 'Use your hands, not your body', txt: 'Reach for the ball with one hand if you want, but only with your feet moving. Never push or grab. Say "ball, ball" out loud.', dur: 0.8, hold: 3.2, footprints: false,
        A: d(-1.5, 4.6, 'defStanceUp'), B: o(-1.6, 6.0, 'dribbleL', 0, 'dribL') },
    ],
  },

  // ------------------------------------------------------------------ HELP / CLOSEOUT
  {
    id: 'help', title: 'Closeout and help defence', cam: 'half',
    blurb: 'Sprint to the shooter (steps 1, 2, 3), then chop your feet. See both the ball and your player.',
    actors: pick('A', 'B', 'B2'),
    init: { A: d(1.2, 2.6, 'helpStance', fa(1.2, 2.6, 4.5, 5.2)), B: o(4.5, 5.2, 'tripleThreat', 0, 'two'), B2: o(-2.5, 4.0, 'catchReady', 0) },
    steps: [
      { cap: 'See your player and the ball', txt: 'When the ball is on the other side, stand one step off your player in the lane and point one hand at the ball and one at your player.', dur: 0.8, hold: 3.2, footprints: false, cam: { at: [1.5, 1.0, 3.5], d: 11, az: 25, el: 36 },
        marks: [{ t: 'label', text: 'You', x: 1.2, y: 2.3, z: 2.6, s: 0.4 }, { t: 'arrow', pts: [[1.2, 2.6], [4.2, 4.9]], c: C.out, w: 0.06, y: 0.05 }] },
      { cap: 'The shooter gets the ball', txt: 'Your player catches the ball. Now it is time to close out, fast.', dur: 0.6, hold: 1.0, footprints: false, B: o(4.5, 5.2, 'tripleThreat', 0, 'two') },
      { cap: 'Steps 1, 2, 3: sprint with a high hand', txt: 'Steps 1, 2, 3: sprint to the shooter in a few big steps, one hand already rising. Keep your head up and your eyes on the ball.', dur: 1.0, hold: 1.6, cam: { at: [2.5, 1.0, 4], d: 9, az: 20, el: 24 },
        A: d(3.0, 3.8, 'closeoutRun', fa(3.0, 3.8, 4.5, 5.2)), marks: [{ t: 'arrow', pts: [[1.2, 2.6], [3.0, 3.8]], c: C.out, w: 0.1 }] },
      { cap: 'Chop step 1: small and quick', txt: 'Slow down BEFORE you arrive. Step 1: a tiny step with your RIGHT foot, feet wide, bend your knees, hand high. Do not jump at the shooter.', foot: { f: 'R', n: 1, say: 'tiny step' }, dur: 0.8, hold: 1.6, footprints: false, cam: { at: [3.8, 1.0, 4.4], d: 6.5, az: 40, el: 12 },
        A: d(3.5, 4.4, 'chopA', fa(3.5, 4.4, 4.5, 5.2)), B: o(4.5, 5.2, 'tripleThreat', 0, 'two'),
        marks: [dot(3.5, 4.4, 'chopA', fa(3.5, 4.4, 4.5, 5.2), 'R', 1)] },
      { cap: 'Chop step 2: other foot, stay balanced', txt: 'Step 2: a tiny step with your LEFT foot. Chop, chop: small, quick steps, never crossing. Stay low, balanced, in front of the shooter.', foot: { f: 'L', n: 2, say: 'tiny step, stay balanced' }, dur: 0.8, hold: 2.8, footprints: false, cam: { at: [3.8, 1.0, 4.4], d: 6.5, az: 40, el: 12 },
        A: d(3.7, 4.5, 'chopB', fa(3.7, 4.5, 4.5, 5.2)), B: o(4.5, 5.2, 'tripleThreat', 0, 'two'),
        marks: [dot(3.5, 4.4, 'chopA', fa(3.5, 4.4, 4.5, 5.2), 'R', 1), dot(3.7, 4.5, 'chopB', fa(3.7, 4.5, 4.5, 5.2), 'L', 2)] },
      { cap: 'Help: stop the drive', txt: 'If your team-mate is beaten, step in front of the driver with your arms up, and let your team-mate recover to your player.', dur: 1.2, hold: 3.0, cam: { at: [1.5, 1.0, 2.5], d: 10, az: 30, el: 30 },
        B: o(2.5, 3.2, 'dribbleRun', 0, 'dribR'), A: d(2.0, 1.7, 'defStanceUp', fa(2.0, 1.7, 2.5, 3.2)), B2: o(-2.5, 4.0, 'catchReady', 0),
        marks: [{ t: 'label', text: 'Stop the ball first', x: 2.9, y: 2.2, z: 1.8, s: 0.42 }] },
      { cap: 'Talk! "Help!" "Ball!" "I got him!"', txt: 'Great defence is loud. Say what you see, and always get back to your own player after helping.', dur: 0.6, hold: 3.4, footprints: false, cam: 'half', marks: [{ t: 'label', text: 'Talk all the time', x: 0, y: 2.0, z: 2.2, s: 0.5 }] },
    ],
  },

  // ------------------------------------------------------------------ REBOUND
  {
    id: 'rebound', title: 'Box out and rebound', cam: { at: [1.2, 1.2, 1.8], d: 8, az: 60, el: 14 },
    blurb: 'Find your player, turn on your front foot, make contact, go get the ball and bring it to your chin.',
    actors: pick('A', 'B', 'A2'),
    init: { A: d(1.1, 1.0, 'defStance', 180), B: o(1.4, 2.4, 'defStance', 0), A2: { x: 6.2, z: 5.5, pose: 'catchHigh', face: 90 } },
    steps: [
      { cap: 'A shot goes up: find your player', txt: 'The moment the ball leaves the shooter\'s hand, find the attacker next to you. Do not watch the ball.', dur: 0.7, hold: 1.8, footprints: false, cam: { at: [1.2, 1.4, 2], d: 9, az: 40, el: 22 },
        ball: [{ t: 0, from: [3, 2.2, 5.5], to: [0.0, 3.3, -0.25], apex: 1.5, len: 1.1 }, { t: 'next', to: [0.7, 3.6, 1.3], apex: 0.6, len: 0.7 }],
        marks: [{ t: 'label', text: 'Find your player', x: 1.4, y: 2.2, z: 1.8, s: 0.42 }] },
      { cap: 'Step 1: pivot on your front foot', txt: 'Step 1: keep your front foot on the spot and swing your back foot round, so your back turns to the attacker. Bend your knees.', dur: 0.8, hold: 2.4, footprints: false, cam: { at: [1.2, 1.0, 1.5], d: 6.5, az: 100, el: 12 },
        A: { x: 1.1, z: 1.0, pose: 'boxTurn', face: 90 }, B: d(1.2, 1.5, 'defStance', 180), ball: { t: 0, hide: true },
        marks: [{ t: 'label', text: 'Step 1: turn', x: 2.1, y: 1.7, z: 1.3, s: 0.45 }] },
      { cap: 'Step 2: back to your player, wide base', txt: 'Step 2: finish the turn so your back is to the attacker, feet wide, bottom low, and your back touches their body so they cannot go round you.', dur: 0.8, hold: 3.0, footprints: false, cam: { at: [1.2, 1.0, 1.5], d: 6.5, az: 100, el: 12 },
        A: o(1.1, 1.0, 'boxOut', 0), B: d(1.2, 1.5, 'defStance', 180),
        marks: [{ t: 'label', text: 'Back to your player', x: 2.1, y: 1.7, z: 1.3, s: 0.45 }] },
      { cap: 'Wide base, arms up and bent', txt: 'Spread your feet wide and keep your elbows out. That makes you big. Do not push with your hands. Small shuffle steps keep your player behind you.', dur: 0.6, hold: 3.0, footprints: false, cam: 'top',
        marks: [{ t: 'zone', x0: 0.2, z0: 0.4, x1: 2.0, z1: 1.8, c: C.gold, o: 0.3 }] },
      { cap: 'Go and get the ball', txt: 'When the ball comes off the rim, bend your knees, push off both feet and jump with both arms up. Take the ball at the highest point.', hold: 1.2, footprints: false, cam: { at: [1.2, 1.3, 1.4], d: 5.6, az: 70, el: 8 },
        A: { ...o(1.1, 1.0, 'ballHigh', 0, 'two'), holdAt: 'hit', jump: { h: 0.26, air: 'reboundJump', hit: 'reboundJump', hitAt: 0.55, pose: ['ballHigh', { lean: 12 }], loadTime: 0.5 } }, B: d(1.5, 1.8, 'defStance'), ball: { from: [0.7, 3.6, 1.3], to: 'A.two', apex: 0.2, t: 0, arrive: 'hit' } },
      { cap: 'Chin the ball, land on two feet', txt: 'Grab the ball with two hands and pull it to your chin, elbows out. Land on two feet at the same time, knees bent, ready to pivot.', dur: 0.7, hold: 3.0, footprints: false, A: o(1.1, 1.2, 'ballHigh', 0, 'two') },
      { cap: 'Outlet: pass it to a team-mate', txt: 'Pivot away from traffic (keep one foot on the spot), look to the side, and make a quick pass to a team-mate near the sideline.', dur: 0.8, hold: 2.6, footprints: false, cam: 'half',
        A: o(1.1, 1.2, 'chestPass', 0, 'two'), ball: { from: 'A.two', to: 'A2.two', apex: 0.5, len: 1.2 }, A2: { pose: 'catchReady', face: 90 } },
    ],
  },

  // ------------------------------------------------------------------ SPACING
  {
    id: 'spacing', title: 'Spacing and give-and-go', cam: 'top',
    blurb: 'Spread out so defenders cannot guard two players at once. Pass, then cut.',
    actors: pick('A', 'A2', 'A3', 'B', 'B2'),
    init: { A: o(0, 8, 'tripleThreat', 0, 'two'), A2: o(5, 6.5, 'catchReady', 0), A3: o(-5, 6.5, 'catchReady', 0), B: d(0, 6.6, 'defStance'), B2: d(4.0, 5.2, 'defStance') },
    steps: [
      { cap: 'Bunched up is easy to guard', txt: 'If everybody stands close together, one defender can stop two or three attackers.', dur: 0.8, hold: 3.0, cam: 'top',
        A2: o(2.0, 7.2, 'catchReady', 0), A3: o(-2.0, 7.2, 'catchReady', 0), B: d(0, 6.2, 'defStance'), B2: d(1.2, 6.0, 'defStance'),
        marks: [{ t: 'zone', x0: -3, z0: 5.5, x1: 3, z1: 9, c: C.out, o: 0.3, label: 'Too close', ls: 0.5 }] },
      { cap: 'Spread out: big spacing', txt: 'Stand about 4 to 5 steps from your team-mates, near the three-point line. The defence must spread out too.', dur: 1.0, hold: 3.0,
        A2: o(5, 6.5, 'catchReady', 0), A3: o(-5, 6.5, 'catchReady', 0), B: d(0, 6.6, 'defStance'), B2: d(4.0, 5.2, 'defStance'),
        marks: [{ t: 'disc', x: 5, z: 6.5, r: 0.4, c: C.good }, { t: 'disc', x: -5, z: 6.5, r: 0.4, c: C.good }, { t: 'disc', x: 0, z: 8, r: 0.4, c: C.good },
          { t: 'label', text: 'Spread out, 4-5 steps apart', x: 0, y: 1.2, z: 10, s: 0.5 }] },
      { cap: 'Give-and-go: pass', txt: 'Pass to your team-mate on the wing.', dur: 0.7, hold: 1.4, A: o(0, 8, 'chestPass', 0, 'two'), A2: { pose: 'catchReady' },
        ball: { from: 'A.two', to: 'A2.two', apex: 0.3, len: 0.8 } },
      { cap: 'Give-and-go: cut to the basket', txt: 'Right after you pass, cut hard to the hoop, past your defender. Show your hands.', dur: 1.2, hold: 1.4, cam: 'top',
        A: o(1.2, 3.4, 'catchReady', fa(1.2, 3.4, 4, 5)), A2: { pose: 'tripleThreat', hold: 'two' }, B: d(0.9, 4.8, 'defSlideL'),
        marks: [{ t: 'arrow', pts: [[0, 8], [0.3, 5.5], [1.2, 3.4]], c: C.out, w: 0.1 }] },
      { cap: 'Get the ball back', txt: 'Your team-mate passes it back into your hands near the hoop, ahead of you, so you can finish.', dur: 0.8, hold: 1.8, A2: { pose: 'chestPass', hold: 'two' }, A: { x: 1.0, z: 2.8, pose: 'catchReady', face: fa(1.0, 2.8, 4, 5) },
        ball: { from: 'A2.two', to: 'A.two', apex: 0.4, len: 1.0 } },
      { cap: 'Finish with a layup', txt: 'Catch, take your steps and finish. Spacing and cutting made an open shot.', dur: 0.8, hold: 3.0, cam: { at: [1, 1.0, 3], d: 11, az: 40, el: 25 },
        A: o(0.9, 1.0, 'layupRelease', fa(0.9, 1.0, 0.2, 0), 'r'), A2: { pose: 'catchReady' },
        ball: [{ from: 'A.r', to: [0, 3.35, -0.34], apex: 0.3, len: 0.45 }, { t: 'next', to: RIM, apex: 0.1, len: 0.35 }, DROP(0.3, 1.2)] },
    ],
  },

  // ------------------------------------------------------------------ FAST BREAK
  {
    id: 'fastbreak', title: 'Fast break', cam: 'topFull',
    blurb: 'Win the ball, run in lanes, pass before the defender commits, and score.',
    actors: pick('A', 'A2', 'B'),
    init: { A: o(-3.5, 17, 'dribbleRun', 0, 'dribR'), A2: o(3.5, 17, 'carryRun', 0), B: d(0, 9, 'defStance') },
    steps: [
      { cap: 'Win the ball and go', txt: 'After a steal or a rebound, push the ball up the court quickly. Two or three fast attackers against fewer defenders is a fast break.', dur: 1.0, hold: 2.6, cam: 'topFull',
        marks: [{ t: 'arrow', pts: [[-3.5, 17], [-3.5, 10]], c: C.out, w: 0.12 }, { t: 'arrow', pts: [[3.5, 17], [3.5, 10]], c: C.out, w: 0.12 }] },
      { cap: 'Run in lanes: wide', txt: 'The player with the ball runs down the middle. Team-mates run wide on each side, so the defender cannot guard everyone.', dur: 2.0, hold: 1.2, cam: { at: [0, 0.6, 9], d: 16, az: 0, el: 40 },
        A: o(-0.8, 9.5, 'dribbleRun', 0, 'dribR'), A2: o(4.4, 9.0, 'carryRun', 0), B: d(0, 6.2, 'defStance'),
        marks: [{ t: 'label', text: 'Wide lanes', x: 4.4, y: 2.0, z: 9, s: 0.45 }] },
      { cap: 'Attack the defender', txt: 'Dribble at the defender at full speed. They must choose: stop you or stop your team-mate.', dur: 1.4, hold: 2.4, cam: { at: [0, 0.8, 5], d: 11, az: 10, el: 36 },
        A: o(-0.4, 6.6, 'dribbleRun', fa(-0.4, 6.6, 0, 3), 'dribR'), A2: o(3.2, 5.4, 'catchReady', 0), B: d(0, 5.0, 'defStance'),
        marks: [{ t: 'label', text: 'Two attackers against one', x: 0, y: 2.4, z: 5, s: 0.5 }] },
      { cap: 'Pass before the defender commits', txt: 'When the defender steps to you, pass to the open team-mate with a chest or bounce pass.', dur: 0.8, hold: 1.4, cam: { at: [0.5, 1.0, 4.4], d: 8, az: 10, el: 18 },
        A: o(-0.6, 5.0, 'chestPass', 0, 'two'), A2: { x: 2.8, z: 4.2, pose: 'catchReady', face: 0 }, B: d(-0.2, 4.2, 'defSlideR', 180), ball: { from: 'A.two', to: 'A2.two', apex: 0.2, len: 0.7 } },
      { cap: 'Finish with a layup', txt: 'Your team-mate catches the ball on the run and finishes with a layup. Stay calm: finish, do not rush.', dur: 0.9, hold: 3.0, cam: { at: [1, 1.0, 3], d: 11, az: 40, el: 25 },
        A2: o(0.9, 1.0, 'layupRelease', fa(0.9, 1.0, 0.2, 0), 'r'), A: o(-1.5, 3.4, 'catchReady', 0),
        ball: [{ from: 'A2.r', to: [0, 3.35, -0.34], apex: 0.3, len: 0.45 }, { t: 'next', to: RIM, apex: 0.1, len: 0.35 }, DROP(0.3, 1.2)] },
      { cap: 'Then sprint back on defence', txt: 'After the shot, everyone runs back to stop the other team\'s fast break. The fast break goes both ways.', dur: 1.2, hold: 2.8, cam: 'topFull',
        A: o(-2, 14, 'dribbleRun', 180), A2: o(2, 12, 'carryRun', 180), marks: [{ t: 'arrow', pts: [[0, 3], [0, 14]], c: C.blue, w: 0.12, label: 'Sprint back', ly: 0.5 }] },
    ],
  },

  // ------------------------------------------------------------------ SCORING
  {
    id: 'scoring', title: 'Scoring: 1, 2 or 3 points', cam: { at: [0, 1.5, 3], d: 15, az: 20, el: 40 },
    blurb: 'A free throw is 1, a shot inside the arc is 2, and behind the arc is 3.',
    actors: pick('A'),
    init: { A: o(0, FT + 0.2, 'shootSet', 0, 'r') },
    steps: [
      { cap: '1 point: a free throw', txt: 'After some fouls you shoot free throws from the line. Each one that goes in is 1 point.', dur: 0.8, hold: 2.6, cam: { at: [0, 1.6, 2.2], d: 10, az: 70, el: 14 },
        A: o(0, FT + 0.2, 'shootRelease', 0, 'r'), ball: SWISH('A.r', 1.3, 1.1, 2),
        marks: [{ t: 'label', text: '+1', x: 0, y: 4.0, z: 0, s: 0.8, bg: 'rgba(31,166,74,.95)' }, { t: 'zone', x0: -0.5, z0: FT - 0.2, x1: 0.5, z1: FT + 0.2, c: C.gold, o: 0.7 }] },
      { cap: '2 points: a shot inside the arc', txt: 'A shot from anywhere inside the three-point line, even from the key, counts 2 points.', dur: 0.8, hold: 2.6, cam: { at: [0, 1.6, 2.2], d: 11, az: 70, el: 14 },
        A: o(1.6, 3.0, 'shootRelease', fa(1.6, 3.0, 0, 0), 'r'), ball: SWISH('A.r', 1.2, 1.0, 2),
        marks: [{ t: 'label', text: '+2', x: 0, y: 4.0, z: 0, s: 0.8, bg: 'rgba(31,166,74,.95)' }, { t: 'line', pts: arcPts(6.75, -77.9, 77.9, 30), c: C.gold, w: 0.12 }] },
      { cap: '3 points: behind the arc', txt: 'Behind the three-point line, both feet must be behind (not touching) the line when you start the shot.', dur: 0.9, hold: 2.8, cam: { at: [1, 1.6, 3], d: 13, az: 60, el: 14 },
        A: o(3.2, 6.6, 'shootRelease', fa(3.2, 6.6, 0, 0), 'r'), ball: SWISH('A.r', 2.6, 1.4, 2),
        marks: [{ t: 'label', text: '+3', x: 0, y: 4.0, z: 0, s: 0.8, bg: 'rgba(31,166,74,.95)' }, { t: 'line', pts: arcPts(6.75, -77.9, 77.9, 30), c: C.gold, w: 0.16 }] },
      { cap: 'A toe on the line is only 2', txt: 'If your foot is on the line when you shoot, the shot counts 2 points, not 3. Step back a little!', dur: 0.9, hold: 3.0, cam: { at: [0, 0.4, 6], d: 5.4, az: 140, el: 40 },
        A: o(0, 6.78, 'shootSet', 0, 'r'), marks: [{ t: 'label', text: 'Toe on the line = 2', x: 0, y: 0.7, z: 6.75, s: 0.5 }, { t: 'line', pts: arcPts(6.75, -20, 20, 10), c: C.gold, w: 0.14 }] },
      { cap: 'Mini-basketball and 3x3', txt: 'In 3x3, a shot inside the arc is 1 point and a shot behind the arc is 2. In some mini-basketball games a shot from far away is still 2. Ask your league.', dur: 0.8, hold: 3.6, cam: 'top',
        marks: [{ t: 'line', pts: arcPts(6.75, -77.9, 77.9, 30), c: C.gold, w: 0.14 }, { t: 'label', text: '3x3: inside 1, outside 2', x: 0, y: 1.0, z: 3, s: 0.55 }] },
    ],
  },

  // ------------------------------------------------------------------ VIOLATIONS
  {
    id: 'violations', title: 'Travelling and double dribble', cam: { at: [0, 1.0, 6], d: 10, az: 60, el: 20 },
    blurb: 'Too many steps, or dribbling again after you have stopped: the referee gives the ball to the other team.',
    actors: pick('A', 'R'),
    init: { A: o(0.0, 9, 'dribbleRun', 0, 'dribR'), R: { x: 3, z: 4, pose: 'stand', face: -70 } },
    steps: [
      { cap: 'Dribble, then catch the ball', txt: 'You may take as many steps as you like while you dribble. The moment you catch the ball with two hands, you stop dribbling.', dur: 1.2, hold: 2.4,
        A: o(0, 7.5, 'dribbleRun', 0, 'dribR') },
      { cap: 'Up to two steps, then stop or pass', txt: 'After you catch the ball you may take two steps (the second one with the ball and your foot landing), then you must shoot or pass.', dur: 1.2, hold: 2.4, cam: { at: [0, 1.0, 5.5], d: 9, az: 60, el: 25 },
        A: o(0, 6.3, 'carryRun', 0, 'two'), marks: [{ t: 'disc', x: 0.1, z: 6.8, r: 0.22, c: C.good, label: '1', ly: 0.5 }, { t: 'disc', x: -0.1, z: 6.0, r: 0.22, c: C.good, label: '2', ly: 0.5 }] },
      { cap: 'Travelling: a third step!', txt: 'If you take three or more steps with the ball in your hands, or you drag your pivot foot, that is travelling.', dur: 0.8, hold: 2.6, cam: { at: [0, 1.0, 5], d: 9, az: 60, el: 25 },
        A: o(0, 5.2, 'carryRunB', 0, 'two'), R: { x: 2.4, z: 5.0, pose: 'refRoll', face: -70 },
        marks: [{ t: 'disc', x: 0.1, z: 5.6, r: 0.22, c: C.out, label: '3!', ly: 0.5 }, { t: 'label', text: 'Travelling: the other team gets the ball', x: 0, y: 2.3, z: 5, s: 0.45, bg: 'rgba(214,69,61,.92)' }] },
      { cap: 'Double dribble: dribble, stop, dribble again', txt: 'Dribble with one hand, then catch the ball with two hands. You may not start to dribble again.', dur: 1.0, hold: 2.4, cam: { at: [0, 1.0, 5], d: 7, az: 60, el: 20 },
        A: o(0, 5.2, 'tripleThreat', 0, 'two'), R: { x: 2.4, z: 5.0, pose: 'stand', face: -70 } },
      { cap: 'Now dribbling again is a violation', txt: 'If you dribble again after holding the ball, the referee calls a double dribble. Pass, shoot or keep the ball.', dur: 0.8, hold: 2.8,
        A: o(0, 5.2, 'dribbleStand', 0, 'dribR'), R: { x: 2.4, z: 5.0, pose: 'refPoint', face: -70 },
        marks: [{ t: 'label', text: 'Double dribble!', x: 0, y: 2.3, z: 5, s: 0.5, bg: 'rgba(214,69,61,.92)' }] },
      { cap: 'It\'s fine to dribble, pivot and pass', txt: 'Using a pivot foot, you can turn and pass or shoot without travelling. Learn the pivot well.', dur: 0.6, hold: 3.0,
        A: o(0, 5.2, 'tripleThreat', 0, 'two'), R: { x: 2.4, z: 5.0, pose: 'stand', face: -70 } },
    ],
  },

  // ------------------------------------------------------------------ FOULS
  {
    id: 'fouls', title: 'Fouls', cam: { at: [0, 1.0, 5.0], d: 9, az: 60, el: 16 },
    blurb: 'Pushing, holding and charging are fouls. The referee raises a fist.',
    actors: pick('A', 'B', 'R'),
    init: { A: o(0, 7.4, 'dribbleR', 0, 'dribR'), B: d(0, 5.6, 'defStance'), R: { x: 3.2, z: 6.2, pose: 'stand', face: -80 } },
    steps: [
      { cap: 'Basketball is a no-contact game (mostly)', txt: 'Some small contact is fine. A foul is when a player gains an unfair advantage by contact: pushing, holding, tripping or hitting.', dur: 0.8, hold: 3.0, cam: { at: [0, 1.0, 5.5], d: 9, az: 60, el: 16 }, A: o(0, 7.2, 'dribbleR', 0, 'dribR') },
      { cap: 'Pushing', txt: 'Using your hands or body to push another player is a foul. Use your feet and your stance, not your hands.', dur: 0.8, hold: 2.6,
        B: d(0, 6.2, 'pushFoul'), A: o(0, 7.0, 'pushed', 0, 'none'), R: { x: 3.2, z: 6.2, pose: 'refFoul', face: -80 },
        marks: [{ t: 'label', text: 'Push = foul', x: 0, y: 2.4, z: 6.5, s: 0.5, bg: 'rgba(214,69,61,.92)' }] },
      { cap: 'Holding', txt: 'Grabbing the other player\'s arm, shirt or body to slow them down is holding. It is also a foul.', dur: 0.8, hold: 2.6,
        A: o(0, 7.2, 'dribbleR', 0, 'dribR'), B: d(0.1, 6.1, 'holdFoul'), R: { x: 3.2, z: 6.2, pose: 'refFoul', face: -80 },
        marks: [{ t: 'label', text: 'Hold = foul', x: 0, y: 2.4, z: 6.5, s: 0.5, bg: 'rgba(214,69,61,.92)' }] },
      { cap: 'Charging', txt: 'If a defender is standing still with both feet set and you run into them, the foul is on YOU. Look up, stop, or go around.', dur: 1.2, hold: 2.6,
        A: o(0, 6.3, 'dribbleRun', 0, 'dribR'), B: d(0, 5.6, 'defStance'), R: { x: 3.2, z: 6.2, pose: 'refFoul', face: -80 },
        marks: [{ t: 'label', text: 'Charge = foul on the attacker', x: 0, y: 2.4, z: 6.2, s: 0.46, bg: 'rgba(214,69,61,.92)' }] },
      { cap: 'What happens next', txt: 'Fouled while shooting: free throws. Fouled but not shooting: the other team throws the ball in. After a team\'s 5th foul in a quarter, the other team gets free throws for every foul (a "bonus").', dur: 0.6, hold: 3.8,
        A: o(0, 5.4, 'shootSet', 0, 'r'), B: d(0, 4.4, 'defStanceUp'), R: { x: 3.2, z: 5.2, pose: 'refFoul', face: -80 }, marks: [{ t: 'line', pts: [[-1.5, FT], [1.5, FT]], c: C.gold, w: 0.1 }] },
      { cap: 'Too many fouls: sit down', txt: 'In FIBA basketball a player with 5 personal fouls leaves the game. In children\'s games, check your league: often it is fewer. Say sorry and play fair.', dur: 0.6, hold: 3.6, A: o(0, 5.4, 'celebrate', 0, 'none'), B: d(0, 4.4, 'hands'), R: { x: 3.2, z: 5.2, pose: 'stand', face: -80 } },
    ],
  },

  // ------------------------------------------------------------------ POSSESSION
  {
    id: 'possession', title: 'Out of bounds and who gets the ball', cam: 'topFull',
    blurb: 'Lines, throw-ins, the jump ball and the possession arrow.',
    actors: pick('A', 'B', 'A2', 'R'),
    init: { A: o(5.0, 14, 'dribbleR', 90, 'dribR'), B: d(6.5, 14, 'defStance'), A2: o(0, 18, 'catchReady', 0), R: { x: -2, z: 14, pose: 'stand', face: 90 } },
    steps: [
      { cap: 'On the line is out', txt: 'The lines around the court are out of bounds. If the ball, or a player holding it, touches the line or the floor outside it, the ball is out.', dur: 0.9, hold: 3.0, cam: { at: [6, 0.8, 12], d: 11, az: 30, el: 36 },
        A: o(6.9, 12.2, 'dribbleRun', 0, 'dribR'), R: { x: 4.5, z: 10.5, pose: 'refPoint', face: 180 },
        marks: [{ t: 'line', pts: [[7.5, 4], [7.5, 20]], c: C.out, w: 0.16 }, { t: 'label', text: 'Sideline: touch = out', x: 6.2, y: 1.6, z: 15.5, s: 0.5 }] },
      { cap: 'Throw-in for the other team', txt: 'The other team throws the ball in from the sideline. The thrower has 5 seconds, and must not step on the court before releasing the ball.', dur: 1.2, hold: 2.6, cam: { at: [6, 1.0, 12], d: 11, az: 30, el: 30 },
        A: o(5.8, 12.2, 'catchReady', 0), B: o(7.9, 12.2, 'chestPass', 270, 'two'), A2: o(4.2, 12.8, 'catchReady', 0),
        ball: { from: 'B.two', to: 'A2.two', apex: 0.4, len: 1.0 } },
      { cap: 'The jump ball starts the game', txt: 'At the start, two players jump at the centre circle. The referee throws the ball up between them, and each tries to tap it to a team-mate.', hold: 1.6, cam: { at: [0, 1.5, 12.4], d: 11, az: 30, el: 20 },
        A: { ...o(0.7, 12.4, 'landStick', 90), jump: TIP }, B: { ...o(-0.7, 12.4, 'landStick', 270), jump: TIP }, R: { x: 0, z: 13.6, pose: 'refPoint', face: 0 },
        ball: { t: 0, from: [0, 1.6, 12.4], to: [0, 3.2, 12.4], apex: 0.4, len: 1.0 }, marks: [{ t: 'disc', x: 0, z: 12.425, r: 1.8, c: C.gold, o: 0.25, label: 'Centre circle', ly: 1.2 }] },
      { cap: 'After that: the possession arrow', txt: 'When both teams hold the ball at the same time (a "held ball"), the arrow decides who throws in. Then the arrow flips to the other team.', dur: 0.8, hold: 3.4, cam: 'topFull',
        marks: [{ t: 'arrow', pts: [[-5, 12.4], [-1.5, 12.4]], c: C.blue, w: 0.16, label: 'Arrow: this team next', ly: 0.8 }] },
      { cap: 'Crossing half-way', txt: 'In FIBA rules a team has 8 seconds to bring the ball past the half-way line, and cannot go back over it with the ball. For young children, many leagues do not use this. Check yours.', dur: 0.8, hold: 3.8, cam: 'topFull',
        A: o(0, 15, 'dribbleRun', 0, 'dribR'), marks: [{ t: 'line', pts: [[-7.5, 12.425], [7.5, 12.425]], c: C.gold, w: 0.2 }, { t: 'label', text: 'Half-way line', x: 6, y: 0.9, z: 12.4, s: 0.5 }] },
    ],
  },

  // ------------------------------------------------------------------ 3x3
  {
    id: 'threebythree', title: '3x3 basketball', cam: 'top',
    blurb: 'Three against three on a half court, with one hoop. Fast, simple and great for kids.',
    actors: pick('A', 'A2', 'A3', 'B', 'B2', 'B3'),
    init: { A: o(0, 7.4, 'tripleThreat', 0, 'two'), A2: o(4.0, 5.2, 'catchReady', 0), A3: o(-4.0, 5.2, 'catchReady', 0), B: d(0, 8.4, 'defStance'), B2: d(3.5, 4.2, 'defStance'), B3: d(-3.5, 4.2, 'defStance') },
    steps: [
      { cap: 'One hoop, three players each', txt: 'The game uses one half court and one hoop. Three players per team, and a team may have one substitute.', dur: 0.8, hold: 3.0, cam: 'top',
        marks: [{ t: 'label', text: '3 against 3, one hoop', x: 0, y: 1.2, z: 10.5, s: 0.55 }] },
      { cap: 'Start with a "check"', txt: 'The attackers start at the top of the arc by passing the ball to the defender and getting it back. This is the ball check.', dur: 0.9, hold: 2.6,
        ball: { t: 0, from: 'A.two', to: 'B.two', apex: 0.3, len: 1.0 }, B: d(0, 8.4, 'catchReady', 180) },
      { cap: 'Scoring: 1 inside, 2 outside', txt: 'A basket from inside the arc is 1 point. From behind the arc it is 2 points.', dur: 0.8, hold: 3.0, cam: 'top',
        marks: [{ t: 'line', pts: arcPts(6.75, -77.9, 77.9, 30), c: C.gold, w: 0.16 }, { t: 'label', text: 'Inside: 1', x: 0, y: 1.0, z: 3, s: 0.6 }, { t: 'label', text: 'Outside: 2', x: 0, y: 1.0, z: 9.5, s: 0.6 }] },
      { cap: 'New possession: clear it behind the arc', txt: 'After a basket, the other team takes the ball from under the hoop. After a defensive rebound or steal, dribble or pass it back behind the arc before you attack.', dur: 1.0, hold: 3.2,
        marks: [{ t: 'arrow', pts: [[1.5, 2.5], [1.5, 8.2]], c: C.out, w: 0.12, label: 'Take it back behind the arc', ly: 0.6 }] },
      { cap: 'The 12-second shot clock', txt: 'You have 12 seconds to take a shot after getting the ball. Count it out loud.', dur: 0.7, hold: 3.0,
        marks: [{ t: 'label', text: '12 seconds to shoot', x: 0, y: 1.2, z: 6, s: 0.6 }] },
      { cap: 'How to win', txt: 'The first team to 21 points wins, or the team ahead after 10 minutes. 3x3 uses a size 6 ball. Kids can use a lower hoop and play to 11.', dur: 0.7, hold: 3.8,
        marks: [{ t: 'label', text: 'First to 21, or 10 minutes', x: 0, y: 1.2, z: 6, s: 0.55 }] },
    ],
  },

  // ------------------------------------------------------------------ AGILITY AND LEGS
  {
    id: 'agility', title: 'Feet and agility: step by step', cam: { at: [0, 0.9, 6], d: 5.2, az: 60, el: 12 },
    blurb: 'Split step, shuffle, grapevine, backpedal, drop step and jab step, each one in numbered steps.',
    actors: pick('A'),
    init: { A: o(0, 6, 'ready') },
    steps: [
      { cap: 'Ready position', txt: 'Feet a little wider than your shoulders, knees bent, weight on the balls of your feet, hands out in front, head up. Every move starts here.', dur: 0.7, hold: 2.8, footprints: false, A: o(0, 6, 'ready') },
      { cap: 'Split step: hop and land ready', txt: 'Step 1: a tiny hop. Step 2: land on both feet together, feet wide, knees bent. From here you can go in any direction.', foot: { f: 'B', say: 'tiny hop, land together' }, hold: 2.2, footprints: false, A: { ...o(0, 6, 'ready'), jump: { h: 0.05, air: 'splitStep', loadTime: 0.16, rise: 0.2 } } },
      { cap: 'Shuffle step 1: lead foot out', txt: 'Step 1: push off the RIGHT foot and step the LEFT foot out to the side. Stay low.', foot: { f: 'L', n: 1, say: 'lead foot, to the side' }, dur: 0.8, hold: 1.8, footprints: false, cam: { at: [0, 0.9, 6], d: 5.2, az: 40, el: 14 },
        A: { x: 0.45, z: 6, pose: 'slideStep1', face: 0 }, marks: [dot(0.45, 6, 'slideStep1', 0, 'L', 1)] },
      { cap: 'Shuffle step 2: back foot follows', txt: 'Step 2: slide the RIGHT foot in after it, wide again. Feet never cross. Step, slide, step, slide.', foot: { f: 'R', n: 2, say: 'slides in after it' }, dur: 0.8, hold: 2.0, footprints: false,
        A: { x: 0.9, z: 6, pose: 'slideStep2', face: 0 }, marks: [dot(0.45, 6, 'slideStep1', 0, 'L', 1), dot(0.9, 6, 'slideStep2', 0, 'R', 2)] },
      { cap: 'Grapevine step 1: cross in front', txt: 'Step 1: face the side and cross your LEFT foot IN FRONT of your right. Arms out.', foot: { f: 'L', n: 1, say: 'crosses IN FRONT' }, dur: 0.8, hold: 1.6, footprints: false, A: { x: 0.9, z: 6, pose: 'cariocaF', face: 90 } },
      { cap: 'Grapevine step 2: step out to the side', txt: 'Step 2: step your RIGHT foot out to the side, wide. Hips stay low.', foot: { f: 'R', n: 2, say: 'out to the side, wide' }, dur: 0.8, hold: 1.6, footprints: false, A: { x: 0.9, z: 5.4, pose: 'cariocaSide', face: 90 } },
      { cap: 'Grapevine step 3: cross behind', txt: 'Step 3: cross your LEFT foot BEHIND the right. Then repeat: in front, side, behind, side.', foot: { f: 'L', n: 3, say: 'crosses BEHIND' }, dur: 0.8, hold: 2.0, footprints: false, A: { x: 0.9, z: 4.8, pose: 'cariocaB', face: 90 } },
      { cap: 'Backpedal: small quick steps', txt: 'Face forward and run backwards with small, quick steps: Step 1, Step 2, Step 3. Stay low and bend your knees. Look where you are going.', dur: 1.6, hold: 1.2, cam: { at: [0, 0.9, 6.5], d: 6.5, az: 70, el: 14 },
        A: { x: 0, z: 8.0, pose: 'backpedal', face: 0 } },
      { cap: 'Drop step: open the door', txt: 'Step 1: swing your back foot back and round so your hips turn. Step 2: push off and run the other way. The ball-handler cannot get past you.', dur: 0.8, hold: 2.6, footprints: false, cam: { at: [0, 0.9, 7.5], d: 5.2, az: 120, el: 14 },
        A: { x: 0, z: 8.0, pose: 'dropStep', face: 150 }, marks: [dot(0, 8.0, 'dropStep', 150, 'R', 1)] },
      { cap: 'Triple threat: ready with the ball', txt: 'Now with the ball. Hold it tight by your hip, knees bent. From here you can shoot, pass or drive.', dur: 1.2, hold: 1.6, footprints: false, cam: { at: [0, 0.9, 5.2], d: 5.0, az: 70, el: 12 },
        A: o(0, 5.4, 'tripleThreat', 0, 'two') },
      { cap: 'Jab step: Step 1, a short fake', txt: 'With the ball in the triple-threat stance: Step 1: a quick short jab with the RIGHT foot at the hoop, then bring it back. Keep your knees bent.', foot: { f: 'R', n: 1, say: 'short, quick jab' }, dur: 0.8, hold: 2.0, footprints: false, cam: { at: [0, 0.9, 5.2], d: 5.0, az: 70, el: 12 },
        A: o(0, 5.4, 'jabStep', 0, 'two'), marks: [dot(0, 5.4, 'jabStep', 0, 'R', 1)] },
      { cap: 'Jab step: Step 2, go!', txt: 'Step 2: if the defender leans back, push off the RIGHT foot and take a long step and go with a dribble.', dur: 1.0, hold: 2.4, cam: { at: 'A', d: 7, az: 50, el: 14 },
        A: o(0.3, 3.9, 'dribbleRun', 0, 'dribR') },
    ],
  },

  {
    id: 'legwork', title: 'Balance and leg strength', cam: { at: [0, 0.9, 6], d: 4.6, az: 100, el: 10 },
    blurb: 'Stork balance, chair squat, lunge, calf raise, jump and stick, skater hop and picking up the ball with your legs.',
    actors: pick('A'),
    init: { A: o(0, 6, 'stand') },
    steps: [
      { cap: 'Stork balance', txt: 'Stand on your right leg, lift the left knee to hip height, and open your arms like wings. Hold for 10 seconds, then swap. Eyes on one spot.', dur: 0.8, hold: 3.0, footprints: false, A: o(0, 6, 'stork') },
      { cap: 'Chair squat: sit back and bend', txt: 'Step 1: feet shoulder-width apart. Step 2: bend your knees and sit back like onto a chair, knees over toes, back straight. Stand up tall.', dur: 0.9, hold: 3.0, footprints: false, A: o(0, 6, 'chairSit') },
      { cap: 'Lunge step 1: long step forward', txt: 'Step 1: take one long step forward with the RIGHT foot. Keep your chest tall.', foot: { f: 'R', n: 1, say: 'one long step forward', heel: true }, dur: 0.8, hold: 2.0, cam: { at: [0, 0.9, 5.5], d: 5, az: 80, el: 10 }, A: o(0, 5.5, 'lungeStretch', 0) },
      { cap: 'Lunge step 2: bend both knees', txt: 'Step 2: bend both knees, back knee almost touching the floor. Push back up and bring the feet together. Repeat with the other leg.', dur: 0.8, hold: 3.0, footprints: false, A: o(0, 5.5, 'lungeStretch', 0) },
      { cap: 'Calf raise: up on your toes', txt: 'Rise up high on your toes, hold for 2 seconds, then lower slowly. 10 times. Strong calves help you jump.', dur: 0.8, hold: 2.4, footprints: false, A: o(0, 5.5, 'calfRaise') },
      { cap: 'Jump: bend, then spring up', txt: 'Step 1: bend your knees and swing your arms back. Step 2: spring up with both arms reaching high.', hold: 1.0, footprints: false, A: { ...o(0, 5.5, 'landStick'), jump: { h: 0.24, hit: 'jumpUp', pose: 'landStick', loadTime: 0.45 } } },
      { cap: 'Stick the landing', txt: 'Land on both feet at the same time, knees bent over the toes, arms forward, and freeze for 2 seconds. Quiet landing.', foot: { f: 'B', say: 'together, freeze', still: true }, dur: 0.8, hold: 3.0, footprints: false, A: o(0, 5.5, 'landStick') },
      { cap: 'Skater hop: balance on one leg', txt: 'Hop sideways from your RIGHT foot to your LEFT foot. Land on one leg, bend the knee, swing the other leg behind. Stick each landing.', foot: [{ f: 'R', say: 'hops off', off: true }, { f: 'L', say: 'lands, knee bends' }], hold: 1.6, footprints: false, A: { ...o(-0.4, 5.5, 'skaterL'), jump: { h: 0.1, off: 'R', land: 'L', air: 'jumpStopAir', pose: 'skaterL', run: false } } },
      { cap: 'Skater hop: the other side', txt: 'Hop back to the right: push off the LEFT foot and land on the RIGHT foot. Slow and balanced is better than fast and wobbly.', foot: [{ f: 'L', say: 'hops off', off: true }, { f: 'R', say: 'lands, knee bends' }], hold: 2.0, footprints: false, A: { ...o(0.5, 5.5, 'skater'), jump: { h: 0.1, off: 'L', land: 'R', air: 'jumpStopAir', pose: 'skater' } } },
      { cap: 'Pick the ball up with your legs', txt: 'Step 1: stand next to the ball. Step 2: bend your knees and sit low with your back straight, then pick it up and stand. Do not bend over from the waist.', dur: 0.9, hold: 3.0, footprints: false, A: o(0, 5.5, 'pickUp') },
    ],
  },

  // ------------------------------------------------------------------ WARM-UP
  {
    id: 'warmup', feetColours: true, title: 'Warm-up moves', cam: { at: 'A', d: 4.6, az: 165, el: 8 },
    blurb: 'Each move at real speed, then slowly, then together with a counter.',
    actors: pick('A'),
    init: { A: o(0, 6, 'stand') },
    // `move` names a repeating move in moves.js. Tap "Keep repeating" on the picture to stay on one move.
    steps: [
      { cap: 'High knees', txt: '20 seconds. Lift your knees to hip height and swing your arms. Stay on the balls of your feet.', move: 'highKnees' },
      { cap: 'Jumping jacks', txt: '20 jumps. Land softly with soft knees. Arms go up as the feet go wide.', move: 'jacks' },
      { cap: 'Arm circles', txt: '10 forward and 10 backward. Start small, then make them big.', move: 'armCircles' },
      { cap: 'Bodyweight squat', txt: '10 squats. Sit back like onto a chair, keep your heels down and your knees over your toes.', move: 'squats' },
      { cap: 'Lunges', txt: '5 each leg. Take a long step and lower your back knee. Keep your chest tall.', move: 'lunges' },
      { cap: 'Defensive slides', txt: 'Slide side to side in your defensive stance, 3 steps each way, quickly but with control. Going right: RIGHT foot steps out, LEFT foot closes up. Going left: LEFT foot steps out, RIGHT foot closes up.', move: 'sideShuffle' },
      { cap: 'After play: shoulders', txt: 'At the end, hold each gentle stretch for 15 seconds. Do not bounce.', move: 'shoulder' },
      { cap: 'After play: calf', txt: 'One foot far behind, heel flat on the floor, front knee bent. 15 seconds each leg.', move: 'calf' },
    ],
  },

  // ------------------------------------------------------------------ FEED / PARTNER
  {
    id: 'feed', title: 'Parent drills: pass, shoot, rebound', cam: 'half',
    blurb: 'The parent passes, the child shoots, the parent rebounds and passes back. Safe and simple.',
    actors: pick('A', 'P'),
    init: { P: o(0.5, 6.0, 'feed', 0, 'two'), A: o(3.2, 4.0, 'catchReady', 0) },
    steps: [
      { cap: 'Parent stands closer to the hoop than the child', txt: 'Hold the ball at your waist. The child waits at the wing with hands out as a target. Pass to the child\'s hands, not the face.', dur: 0.8, hold: 3.0, cam: { at: [1.8, 1.0, 4.8], d: 9, az: 20, el: 25 } },
      { cap: 'Pass to the target hands', txt: 'Use a soft chest pass or a bounce. Make the pass easy so the child feels like a star.', dur: 0.7, hold: 1.4, P: o(0.5, 6.0, 'chestPass', 0, 'two'),
        ball: { from: 'P.two', to: 'A.two', apex: 0.3, len: 0.8 } },
      { cap: 'Child catches and shoots', txt: 'The child catches with two hands, sets the feet and shoots with the BEEF form.', dur: 0.8, hold: 2.0, cam: { at: [1.5, 1.8, 2.5], d: 10, az: 40, el: 18 },
        A: { pose: 'shootRelease', hold: 'r', x: 3.2, z: 4.0, face: fa(3.2, 4.0, 0, 0) }, ball: [{ from: 'A.r', to: [0.0, 3.35, -0.1], apex: 1.4, len: 1.1, spin: 2 }, { t: 'next', shape: 'fall', to: [1.0, 0.12, 2.2], len: 1.2 }] },
      { cap: 'Parent rebounds, then passes back', txt: 'Do not shoot. Parents pick up the ball, pass it to the child, and move to a new spot each time. This keeps the child shooting fast.', dur: 1.0, hold: 3.0, cam: 'half',
        P: o(1.0, 2.2, 'ballHigh', 0, 'two'), A: o(3.2, 4.0, 'catchReady', 0) },
      { cap: 'Count makes and move spots', txt: 'After 5 shots, move to another spot: wing, top, other wing. Cheer for good form, not only for makes.', dur: 0.8, hold: 3.4, cam: 'top',
        marks: [{ t: 'disc', x: 3.5, z: 4.0, r: 0.35, c: C.gold, label: '1', ly: 0.6 }, { t: 'disc', x: 0, z: 6.8, r: 0.35, c: C.gold, label: '2', ly: 0.6 }, { t: 'disc', x: -3.5, z: 4.0, r: 0.35, c: C.gold, label: '3', ly: 0.6 }] },
    ],
  },

  // ------------------------------------------------------------------ SMALL SPACE
  {
    id: 'space', title: 'Small space and driveway set-up', cam: { at: [0, 1.0, 3.5], d: 12, az: 20, el: 24 }, venue: 'driveway', hoop: 2.6,
    blurb: 'A driveway, an apartment compound or a corner of a car park: what you need and how to stay safe.',
    actors: pick('A', 'P'),
    init: { A: o(1.5, 3.6, 'dribbleStand', 0, 'dribR'), P: { x: -3, z: 4.5, pose: 'stand', face: 0 } },
    steps: [
      { cap: 'A flat, clean, 3 x 4 m patch', txt: 'Look for flat ground with no cars, bikes or windows nearby. Sweep away sand and stones. A free area of about 3 m by 4 m is enough for ball handling.', dur: 0.8, hold: 3.2, cam: 'top',
        marks: [{ t: 'zone', x0: -1.5, z0: 1.0, x1: 1.5, z1: 5.0, c: C.good, o: 0.35, label: '3 m x 4 m', ls: 0.5 }] },
      { cap: 'A lower hoop at 2.4 to 2.6 m', txt: 'A portable or wall hoop that adjusts is perfect. For ages 6 to 8, set it at 2.4 m. Move up to 2.6 m, then 3.05 m as the child grows.', dur: 0.8, hold: 3.2, cam: { at: [0, 1.6, 1.5], d: 9, az: 45, el: 10 },
        A: o(0.8, 2.2, 'shootRelease', 0, 'r'), marks: [{ t: 'label', text: 'Mini hoop 2.6 m', x: -1.7, y: 2.8, z: 0, s: 0.55 }] },
      { cap: 'Dribbling in a tiny space', txt: 'Use cones or bottles as pretend defenders. Dribble round them with small steps. This works in a hallway too.', dur: 1.0, hold: 3.0, cam: { at: [0, 0.8, 4.5], d: 9, az: 30, el: 30 },
        A: o(-0.8, 4.2, 'dribbleProtect', 0, 'dribR'), marks: [{ t: 'cone', x: -0.8, z: 5.2 }, { t: 'cone', x: 0.5, z: 4.4 }, { t: 'cone', x: -0.5, z: 3.4 }, { t: 'cone', x: 0.6, z: 2.8 }] },
      { cap: 'Safety first', txt: 'Put a blocker such as a net, a fence or a tall bin behind the hoop so the ball does not roll on to a road. Never play near cars. Wear shoes, not slippers, and look out for little ones.', dur: 0.6, hold: 3.8, cam: { at: [0, 1.0, 3.5], d: 12, az: 20, el: 24 },
        marks: [{ t: 'label', text: 'No road, no cars', x: -3.5, y: 1.2, z: 2.5, s: 0.5, bg: 'rgba(214,69,61,.92)' }] },
      { cap: 'Quiet apartment? Soft ball, soft floor', txt: 'Use a foam or low-bounce ball, or do stationary ball handling on a rug or yoga mat, with no loud bouncing at night. Dribble on grass or sand for resistance.', dur: 0.8, hold: 3.8, cam: { at: [0, 0.8, 3.6], d: 6, az: 60, el: 14 },
        A: o(0.0, 3.6, 'dribbleStand', 0, 'dribR'), marks: [{ t: 'zone', x0: -0.7, z0: 3.0, x1: 0.7, z1: 4.2, c: C.purple, o: 0.35, label: 'Mat', ls: 0.4 }] },
    ],
  },
];

export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
