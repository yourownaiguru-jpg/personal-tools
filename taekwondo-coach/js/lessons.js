// 3D lessons. Each lesson is a short animation made of steps. Coordinates are metres on the floor:
// x across (the child's right is +x when facing away from you), z towards you; the child normally faces -z (face 0), the partner faces +z (face 180).
// A = you (the child, right-handed), P = parent / partner, B = a second child. Blue footprints = right foot, orange = left foot.
// Footprints are drawn from the real position of the model's feet, so they always match the pose.
import { anklesWorld, fullPose } from './rig.js';
import { POSES } from './poses.js';

const kid = (label, extra = {}) => ({ label, belt: 'yellow', hair: '#2b1d14', ...extra });
const ACT = {
  A: kid('You', { band: '#ffffff' }),
  A2: kid('Partner', { belt: 'green', hair: '#3a2416', ponytail: true, skin: '#c98d5f', labelBg: 'rgba(31,166,160,.9)' }),
  G: kid('You', { band: '#ffffff', gear: { hogu: '#cf3a32', head: '#cf3a32', shin: true, fore: '#cf3a32', gloves: '#cf3a32' }, belt: 'green' }),
  B: kid('Partner', { belt: 'green', skin: '#efc29b', hair: '#1c1c1c', labelBg: 'rgba(59,111,214,.9)', gear: { hogu: '#2a64b8', head: '#2a64b8', shin: true, fore: '#2a64b8', gloves: '#2a64b8' } }),
  P: { label: 'Parent', uniform: 'tee', shirt: '#2f6f4f', pants: '#3b3b3b', belt: null, hair: '#3a2a1c', scale: 1.22, skin: '#d99d6d', labelBg: 'rgba(47,111,79,.9)', hold: 'shield', holdColor: '#2a64b8' },
  PP: { label: 'Parent', uniform: 'tee', shirt: '#2f6f4f', pants: '#3b3b3b', belt: null, hair: '#3a2a1c', scale: 1.22, skin: '#d99d6d', labelBg: 'rgba(47,111,79,.9)', hold: 'pads', holdColor: '#d94a3a' },
  C: { label: 'Instructor', uniform: 'dobok', belt: 'black', collar: '#16181b', hair: '#1c1c1c', scale: 1.22, skin: '#d99d6d', labelBg: 'rgba(22,24,27,.9)' },
};
const pick = (...ids) => Object.fromEntries(ids.map((i) => [i, ACT[i]]));
const C = { out: '#ff5a36', good: '#1fa64a', blue: '#2b6cb0', gold: '#ffd23f', purple: '#8e5bd6', red: '#d94a3a' };

// ---- helpers
const poseOf = (spec) => (Array.isArray(spec) ? fullPose({ ...POSES[spec[0]], ...(spec[1] || {}) }) : fullPose(POSES[spec]));
// put the root where this pose's `foot` ('R' | 'L') lands on world spot [fx, fz]
function pl(spec, face, foot, fx, fz) {
  const a = anklesWorld(poseOf(spec), face)[foot];
  return { x: +(fx - a[0]).toFixed(3), z: +(fz - a[1]).toFixed(3), face, pose: spec };
}
// footprints for the actor state st: numbers = [rightNumber, leftNumber] (or undefined to skip a number)
function feet(st, nums = [], opt = {}) {
  const p = poseOf(st.pose), w = anklesWorld(p, st.face);
  const out = [];
  for (const [side, key, fy, k] of [['R', 'R', p.rfy, 0], ['L', 'L', p.lfy, 1]]) {
    if (opt.only && opt.only !== side) continue;
    const yaw = st.face + fy + p.pel;
    const a = w[key], d = [-Math.sin(yaw * Math.PI / 180), -Math.cos(yaw * Math.PI / 180)];
    out.push({ t: 'foot', side, x: +(st.x + a[0] + d[0] * 0.05).toFixed(3), z: +(st.z + a[1] + d[1] * 0.05).toFixed(3), yaw, n: nums[k], ly: opt.ly });
  }
  return out;
}
const lab = (text, x, y, z, s = 0.4) => ({ t: 'label', text, x, y, z, s });
const plumb = (x, z, h, label, y0) => ({ t: 'plumb', x, z, h, label, y0 });
const spot = (x, y, z, label, c) => ({ t: 'spot', x, y, z, label, c });
const top = (x = 0, z = 0, d = 5) => ({ at: [x, 0, z], d: Math.max(d, 3.8), az: 0, el: 70 });
const side = (x, z, d = 3.6, az = 90) => ({ at: [x, 0.8, z], d, az, el: 7 });
const front = (x, z, d = 3.6) => ({ at: [x, 0.8, z], d, az: 180, el: 8 });
const three = (x, z, d = 4.2, az = 35) => ({ at: [x, 0.8, z], d, az, el: 10 });
// High front three-quarter view for stance steps: the footprints and the whole body (knees, hips) are both visible.
// A straight top-down view is kept only for footwork patterns (footwork, poomsae).
const hi = (x = 0, z = 0, d = 3.4, az = 145) => ({ at: [x, 0.55, z], d: Math.max(d + 0.4, 3.8), az, el: 34 });

const K = { x: 0, z: 0, face: 0 };

export const LESSONS = [
  // ------------------------------------------------------------------ DOJANG
  {
    id: 'dojang', title: 'Meet the dojang', cam: { at: [0, 0.4, -1], d: 14, az: 20, el: 32 }, venue: 'dojang',
    blurb: 'The training floor, the mats, where shoes and parents go, and the clear space you need.',
    actors: pick('A', 'C'),
    init: { A: { ...pl('attention', 0, 'R', 0.05, 3.2) }, C: { x: 0, z: -3.2, face: 0, pose: 'attention' } },
    steps: [
      { cap: 'A dojang is a training hall', txt: 'In Korean, "dojang" means the place where we learn the way. Taekwondo is trained barefoot on soft mats.', dur: 0.8, hold: 3.0, cam: { at: [0, 0.4, -1], d: 14, az: 20, el: 32 },
        marks: [{ t: 'zone', x0: -4, z0: -4, x1: 4, z1: 4, c: C.blue, o: 0.18, label: 'Training mats', ls: 0.5 }] },
      { cap: 'Shoes off at the edge', txt: 'Take shoes off before you step on the mats. Leave them in a neat line, toes out, at the edge of the mat.', dur: 0.8, hold: 2.8, cam: { at: [0, 0.4, 3], d: 10, az: 0, el: 40 },
        marks: [{ t: 'zone', x0: -2, z0: 4.4, x1: 2, z1: 5.2, c: C.gold, o: 0.6, label: 'Shoes here', ls: 0.45 }] },
      { cap: 'Bow when you step on and off', txt: 'At the edge of the mat, stop, face the training area and give a small bow. It says "thank you for this place".', dur: 1.0, hold: 2.8, cam: three(0, 3.6, 4.6, 30),
        A: { ...pl('bowHalf', 0, 'R', 0.05, 4.0) } },
      { cap: 'Parents wait at the side', txt: 'Parents sit or stand at the side, never in the kicking space. A good coach-parent stays close but out of the way when the child practises alone.', dur: 0.8, hold: 3.0, cam: { at: [0, 0, 0], d: 18, az: 0, el: 60 },
        marks: [{ t: 'zone', x0: 4.6, z0: -3, x1: 6.8, z1: 3, c: C.good, o: 0.4, label: 'Parent seats', ls: 0.45 }, { t: 'zone', x0: -4, z0: -4, x1: 4, z1: 4, c: C.blue, o: 0.15 }] },
      { cap: 'Keep a clear kicking space', txt: 'Every child needs at least 2 metres all round with nothing on the floor: no bags, bottles or shoes. Check the floor before you start.', dur: 0.8, hold: 3.0, cam: { at: [0, 0, 0], d: 12, az: 0, el: 70 },
        A: { x: 0, z: 0, face: 0, pose: 'fight' },
        marks: [{ t: 'disc', x: 0, z: 0, r: 2.0, c: C.good, o: 0.25, label: '2 m clear all round', ly: 1.4 }] },
      { cap: 'Mats, shields and bags', txt: 'The shields on the rack and the heavy bag are for pad work with a coach or parent. Do not climb or hang on them.', dur: 0.8, hold: 2.8, cam: { at: [3, 1.2, -9], d: 6, az: 0, el: 10 } },
    ],
  },

  // ------------------------------------------------------------------ BOW
  {
    id: 'bow', title: 'Bowing and manners', cam: three(0, 0, 4.2, 40), venue: 'dojang',
    blurb: 'Attention, the bow, and the words of respect. Where manners are part of every class.',
    actors: pick('A', 'C'),
    init: { A: { ...pl('attention', 0, 'R', 0.05, 1.3) }, C: { x: 0, z: -1.6, face: 180, pose: 'attention' } },
    steps: [
      { cap: 'Charyeot: attention', txt: 'Heels together, toes a little open, arms straight at the sides, chin level, eyes forward. Stand tall and still.', dur: 0.8, hold: 2.8, cam: front(0, 0.6, 3.4) ,
        marks: [] },
      { cap: 'Feet together, toes open', txt: 'Look at the feet: heels touch, toes point out a tiny bit. The two footprints share one line.', dur: 0.5, hold: 2.8, cam: top(0, 1.3, 1.6),
        A: { ...pl('attention', 0, 'R', 0.05, 1.3) } },
      { cap: 'Kyeongrye: the bow', txt: 'Keep the back straight and bend from the waist, about 30 degrees. Look down for a moment, then come up.', dur: 1.0, hold: 2.4, cam: side(0, 1.3, 3.2, 90),
        A: { pose: 'bow' } },
      { cap: 'Come up, eyes up', txt: 'Rise slowly, eyes meet the instructor. Never bow with the hands in the pockets, and never look away while bowing.', dur: 0.9, hold: 2.4, cam: three(0, 0.6, 4.6, 30),
        A: { pose: 'attention' } },
      { cap: 'Speak up with respect', txt: 'Say "Yes, sir / ma\'am" or "Taekwondo!" clearly. A loud, clear voice (a kihap) shows spirit. Use your normal voice at home.', dur: 0.7, hold: 3.0, cam: front(0, 0.6, 4.0),
        A: { pose: 'fistUp' } },
    ],
  },

  // ------------------------------------------------------------------ READY STANCES
  {
    id: 'ready', title: 'Ready stances', cam: hi(0, 0, 3.2), venue: 'dojang',
    blurb: 'Charyeot (attention) and junbi (ready): where the feet go before every pattern.',
    actors: pick('A'),
    init: { A: { ...pl('attention', 0, 'R', 0.055, 0) } },
    steps: [
      { cap: 'Attention: feet together', feet: { A: [1, 2] }, txt: 'Step 1: put both heels together on the line. Toes open a little (about 30 degrees). Knees straight but not locked.', dur: 0.5, hold: 3.0, cam: hi(0, 0, 2.6),
        A: { ...pl('attention', 0, 'R', 0.055, 0) }, marks: [] },
      { cap: 'Junbi: ready stance', feet: { A: [1, 2] }, txt: 'Step 2: slide the LEFT foot out to the side, about hip width (20 cm, one foot-length of gap is too wide). Toes point straight ahead.', foot: { f: 'L', n: 1, say: 'out to hip width' }, dur: 0.9, hold: 3.2, cam: hi(0, 0, 2.6),
        A: { ...pl('junbi', 0, 'R', 0.055, 0) } },
      { cap: 'Fists in front of the belt', txt: 'Make two fists (thumb outside, over the fingers) and hold them low, in front of the belt, a fist-width apart. Elbows relaxed.', dur: 0.7, hold: 2.8, cam: front(0, 0, 3.0),
        A: { ...pl('junbi', 0, 'R', 0.055, 0) } },
      { cap: 'Side view: tall and soft', txt: 'Head over shoulders, shoulders over hips, hips over feet. Knees soft (not stiff), weight on the middle of both feet.', dur: 0.6, hold: 2.8, cam: side(0, 0, 3.2, 90),
        A: { ...pl('junbi', 0, 'R', 0.055, 0) },
        marks: [plumb(0, 0, 1.3, 'ear, shoulder, hip, ankle in a line', 0)] },
    ],
  },

  // ------------------------------------------------------------------ WALKING STANCE
  {
    id: 'walking', title: 'Ap seogi: walking stance', cam: hi(0, 0, 3.4), venue: 'dojang',
    blurb: 'The natural stance of a walking step: one big step long, hip width wide.',
    actors: pick('A'),
    init: { A: { ...pl('junbi', 0, 'R', 0.1, 0) } },
    steps: [
      { cap: 'Start in ready stance', feet: { A: [1, 2] }, txt: 'Footprint 1 (blue) is your right foot. Footprint 2 (orange) is your left foot. Stand in junbi, feet hip width apart.', dur: 0.6, hold: 2.8, cam: hi(0, 0, 3.0),
        A: { ...pl('junbi', 0, 'R', 0.1, 0) } },
      { cap: 'Step 1: keep the right foot still', feet: { A: [1, 2] }, txt: 'Step 1: your RIGHT foot stays on blue 1, toes straight ahead. This is the front foot.', foot: { f: 'R', n: 1, say: 'front foot, stays', still: true }, dur: 0.8, hold: 2.6,
        A: { ...pl('junbi', 0, 'R', 0.1, 0) } },
      { cap: 'Step 2: left foot back one step', feet: { A: [1, 2] }, txt: 'Step 2: slide the LEFT foot straight back one big step (about 55 cm, two and a half foot-lengths). Keep it in its own lane, still hip width wide. Toes forward.', foot: { f: 'L', n: 2, say: 'one big step back' }, dur: 1.2, hold: 3.4,
        A: { ...pl('walkRsides', 0, 'R', 0.1, 0) } },
      { cap: 'Step 3: bend, a little', feet: { A: [1, 2] }, txt: 'Step 3: the front knee bends a little and the back leg stays almost straight. Weight is about half and half. Chin level.', dur: 0.6, hold: 3.0, cam: side(0, 0.2, 3.4, 90),
        A: { ...pl('walkR', 0, 'R', 0.1, 0) },
        marks: [plumb(0.1, -0.2, 0.55, 'knee stays behind the toes')] },
      { cap: 'Front view: two lanes', txt: 'From the front you see two lanes, like train tracks. The feet are NOT on one line (a tightrope) and NOT wider than the hips.', dur: 0.7, hold: 3.0, cam: front(0, 0.2, 3.4),
        A: { ...pl('walkR', 0, 'R', 0.1, 0) } },
      { cap: 'Walk it: swap feet', txt: 'Step 4: to walk forward, the back (LEFT) foot passes the front foot and lands one big step ahead on footprint 3. Heel first, then the whole foot. The pelvis stays level, no bobbing.', foot: { f: 'L', n: 3, say: 'passes, heel first', heel: true }, dur: 1.3, hold: 2.8, cam: hi(0, -0.4, 3.6),
        A: { ...pl('walkL', 0, 'R', 0.1, 0) }, feet: { A: [1, 3] } },
    ],
  },

  // ------------------------------------------------------------------ FRONT STANCE
  {
    id: 'front', title: 'Ap kubi: front stance', cam: hi(0, 0, 3.6), venue: 'dojang',
    blurb: 'A long, low stance for strong punches and blocks. The front knee bends over the toes.',
    actors: pick('A'),
    init: { A: { ...pl('walkRsides', 0, 'R', 0.11, -0.2) } },
    steps: [
      { cap: 'Begin from walking stance', feet: { A: [1, 2] }, txt: 'Put the right foot on blue 1 and the left on orange 2, like walking stance. Now we make it longer and lower.', dur: 0.5, hold: 2.8, cam: hi(0, 0, 3.4),
        A: { ...pl('walkRsides', 0, 'R', 0.11, -0.2) } },
      { cap: 'Step 1: left foot back further', feet: { A: [1, 2] }, txt: 'Step 1: slide the LEFT foot back until the feet are about 75 cm apart (three and a half foot-lengths). Keep the lanes hip width.', foot: { f: 'L', n: 1, say: 'back a little further' }, dur: 1.2, hold: 3.2,
        A: { ...pl('frontRsides', 0, 'R', 0.11, -0.2) } },
      { cap: 'Step 2: turn the back foot out', txt: 'Step 2: turn the back (left) toes out a little, about 25 degrees. The back foot stays flat: the heel must not lift.', dur: 0.5, hold: 3.0 },
      { cap: 'Step 3: bend the front knee', feet: { A: [1, 2] }, txt: 'Step 3: sit into the front leg until the knee is above the toes, not past them. The back leg is straight and strong.', dur: 0.8, hold: 3.2, cam: side(0, 0.1, 3.6, 90),
        A: { ...pl('frontRsides', 0, 'R', 0.11, -0.2) },
        marks: [plumb(0.11, -0.26, 0.6, 'knee over the toes, not past'), plumb(-0.11, 0.22, 0.3, 'back leg straight')] },
      { cap: 'Hips and chest face the front', txt: 'Hips and chest face forward. Weight is about 60 per cent on the front leg. Do not lean the body forward or backward.', dur: 0.6, hold: 3.0, cam: front(0, 0, 3.8),
        A: { ...pl('frontR', 0, 'R', 0.11, -0.2) } },
      { cap: 'Easy check for parents', txt: 'Check: can your child see the big toe of the front foot just beyond the knee? Is the back heel on the floor? Then it is correct.', dur: 0.5, hold: 3.0, cam: three(0.2, 0, 3.6, 50) },
    ],
  },

  // ------------------------------------------------------------------ HORSE STANCE
  {
    id: 'horse', title: 'Juchum seogi: horse-riding stance', cam: hi(0, 0, 3.2), venue: 'dojang',
    blurb: 'Feet wide and parallel, knees bent like sitting on a horse. Builds strong legs.',
    actors: pick('A'),
    init: { A: { ...pl('relaxed', 0, 'R', 0.11, 0) } },
    steps: [
      { cap: 'Start with feet together', txt: 'Begin standing tall, feet hip width apart. Blue 1 is the right foot, orange 2 is the left.', dur: 0.5, hold: 2.6, cam: hi(0, 0, 2.6) },
      { cap: 'Step 1: right foot out to the side', feet: { A: [1, 2] }, txt: 'Step 1: step the RIGHT foot out to the side, about 25 cm from the middle line. Toes point straight ahead.', foot: { f: 'R', n: 1, say: 'out to the side' }, dur: 0.9, hold: 3.0,
        A: { ...pl(['relaxed', { rth: [0.28, -0.96, 0], rsh: [0.28, -0.96, 0] }], 0, 'L', -0.11, 0) } },
      { cap: 'Step 2: feet parallel, 1.5 shoulders wide', feet: { A: [1, 2] }, txt: 'Step 2: the LEFT foot goes out the same way, so the feet end up about 50 cm apart (one and a half shoulder widths), toes forward and parallel. Check: the inside edges of both feet are parallel.', foot: { f: 'L', n: 2, say: 'out, toes forward' }, dur: 0.8, hold: 3.2,
        A: { ...pl('horseSides', 0, 'L', -0.25, 0) } },
      { cap: 'Step 3: sit down, knees over toes', feet: { A: [1, 2] }, txt: 'Step 3: bend the knees until the thighs are nearly level (kids: only as low as you can stay comfy). Knees point over the toes, not in.', dur: 0.9, hold: 3.2, cam: front(0, 0, 3.4),
        A: { ...pl('horseSides', 0, 'L', -0.25, 0) },
        marks: [plumb(0.25, -0.06, 0.55, 'knees over toes'), plumb(-0.25, -0.06, 0.55)] },
      { cap: 'Side view: back straight', txt: 'From the side, sit tall like on a chair with a straight back. Do not stick your bottom out or lean forward. Fists rest at the hips.', dur: 0.7, hold: 3.0, cam: side(0, 0, 3.2, 90),
        A: { ...pl('horseFists', 0, 'L', -0.25, 0) } },
      { cap: 'Hold it only for a short time', txt: 'Young children hold the stance for 10 to 20 seconds, with a rest. If the knees shake or hurt, stand up. Never push through pain.', dur: 0.6, hold: 2.8, cam: front(0, 0, 4.0) },
    ],
  },

  // ------------------------------------------------------------------ BACK STANCE
  {
    id: 'back', title: 'Dwit kubi: back stance (older kids)', cam: hi(0, 0, 3.2), venue: 'dojang',
    blurb: 'Weight on the back leg, back foot turned out like a right angle. For ages 9 and up, with an instructor.',
    actors: pick('A'),
    init: { A: { ...pl('junbi', 0, 'R', 0.1, 0.22) } },
    steps: [
      { cap: 'Start in ready stance', feet: { A: [1, 2] }, txt: 'Back stance is harder: the feet are at a right angle. Learn it with an instructor if you can. Start in junbi.', dur: 0.5, hold: 2.8,
        A: { ...pl('junbi', 0, 'R', 0.1, 0.22) } },
      { cap: 'Step 1: back foot out, like an L', feet: { A: [2, 1] }, txt: 'Step 1: the RIGHT foot is the back foot. Turn it out until it points to the side, a right angle (90 degrees) to the front.', foot: { f: 'R', n: 1, say: 'back foot, turns out' }, dur: 0.8, hold: 3.0,
        A: { ...pl(['junbi', { rfy: -90 }], 0, 'R', 0.1, 0.22) } },
      { cap: 'Step 2: front foot one step forward', txt: 'Step 2: the LEFT foot slides forward about 40 cm. The front foot points straight ahead. The two feet make a letter L.', foot: { f: 'L', n: 2, say: 'front, straight ahead' }, dur: 0.9, hold: 3.2,
        A: { ...pl('backL', 0, 'R', 0.1, 0.22) } },
      { cap: 'Step 3: sit on the back leg', feet: { A: [2, 1] }, txt: 'Step 3: bend the back knee over the back toes and sit. About 70 per cent of your weight is on the back leg. The front leg is nearly straight, with only the front foot lightly resting.', dur: 0.9, hold: 3.4, cam: side(0, 0.1, 3.4, 90),
        marks: [plumb(0.1, 0.1, 0.55, 'back knee over back toes')] },
      { cap: 'Chest turned half way', txt: 'The chest turns about 30 degrees toward the front foot (not fully sideways). Keep the head up and the shoulders relaxed.', dur: 0.6, hold: 3.0, cam: front(0, 0, 3.6) },
    ],
  },

  // ------------------------------------------------------------------ FIGHT STANCE
  {
    id: 'fight', title: 'Gyeorugi stance: sparring stance', cam: hi(0, 0, 3.4), venue: 'dojang',
    blurb: 'The bouncy, side-on stance for partner drills: guard up, knees soft, ready to move.',
    actors: pick('A'),
    init: { A: { ...pl('relaxed', 0, 'L', -0.09, -0.25) } },
    steps: [
      { cap: 'Start with feet hip width', feet: { A: [2, 1] }, txt: 'Orange 1 is your LEFT foot: it will be the front foot. Put it on the mark and stand tall.', dur: 0.5, hold: 2.6,
        A: { ...pl('relaxed', 0, 'L', -0.09, -0.25) } },
      { cap: 'Step 1: right foot back, turned out', feet: { A: [2, 1] }, txt: 'Step 1: step the RIGHT foot back about 50 cm and out to the side, so it points about half way to the right (50 degrees). Heels stay low or just float.', foot: { f: 'R', n: 1, say: 'back and out, turned' }, dur: 1.0, hold: 3.2,
        A: { ...pl('fight', 0, 'L', -0.09, -0.25) } },
      { cap: 'Step 2: bend the knees', feet: { A: [2, 1] }, txt: 'Step 2: bend both knees a little. Weight is even, 50:50, and ready to go either way. Do not stand stiff.', dur: 0.7, hold: 3.0, cam: side(0, 0, 3.4, 90),
        A: { ...pl('fight', 0, 'L', -0.09, -0.25) }, marks: [plumb(-0.09, -0.3, 0.55, 'front knee over toes')] },
      { cap: 'Guard up', txt: 'Step 3: fists up near the chin, elbows in, front hand a little ahead. Chin tucked, eyes on your partner\'s chest.', dur: 0.7, hold: 3.0, cam: three(0, 0, 3.0, 150),
        A: { ...pl('fight', 0, 'L', -0.09, -0.25) } },
      { cap: 'Front view: narrow target', txt: 'From the front the body is turned side-on, which makes you a narrow target. The two feet are about hip width apart, not on one line.', dur: 0.6, hold: 3.0, cam: front(0, 0, 3.6),
        A: { ...pl('fight', 0, 'L', -0.09, -0.25) } },
    ],
  },

  // ------------------------------------------------------------------ FOOTWORK
  {
    id: 'footwork', title: 'Footwork: slide, step, retreat', cam: top(0, 0.3, 4.6), venue: 'dojang',
    blurb: 'Move without crossing the feet. The front foot goes first going forward, the back foot first going back.',
    actors: pick('A'),
    init: { A: { ...pl('fight', 0, 'L', -0.09, 0.6) } },
    steps: [
      { cap: 'Stay in your stance', feet: { A: [2, 1] }, txt: 'Orange 1 is the left (front) foot and blue 2 the right (back). We keep this shape the whole time.', dur: 0.5, hold: 2.6,
        A: { ...pl('fight', 0, 'L', -0.09, 0.6) }, marks: [] },
      { cap: 'Forward: front foot first', feet: { A: [2, 1] }, txt: 'Step 1: slide the front (left) foot forward about 15 cm. The back foot waits. Never cross the feet.', foot: { f: 'L', n: 1, say: 'front, slides forward' }, dur: 0.9, hold: 2.8,
        A: { ...pl('fightStepL', 0, 'L', -0.09, 0.15) } },
      { cap: 'Close up the gap', feet: { A: [2, 1] }, txt: 'Step 2: the RIGHT foot, the back foot, follows the same distance, so the stance is back to its normal shape. Both knees stay bent and the head stays at the same height: no bobbing.', foot: { f: 'R', n: 2, say: 'back foot follows' }, dur: 0.8, hold: 2.8,
        A: { ...pl('fight', 0, 'L', -0.09, -0.1) } },
      { cap: 'Backward: back foot first', feet: { A: [2, 1] }, txt: 'To retreat, the RIGHT foot, the back foot, goes first (about 15 cm), then the front foot follows. Small, quick, quiet steps.', foot: { f: 'R', n: 1, say: 'back foot goes first' }, dur: 0.9, hold: 2.8,
        A: { ...pl('fightWide', 0, 'L', -0.09, 0.05) } },
      { cap: 'Back to the starting stance', feet: { A: [2, 1] }, txt: 'Step 2: the LEFT foot, the front foot, follows, and you are in your normal stance again. Practise forward, back, forward, back with a steady rhythm.', foot: { f: 'L', n: 2, say: 'front foot follows' }, dur: 0.9, hold: 2.8,
        A: { ...pl('fight', 0, 'L', -0.09, 0.6) } },
    ],
  },

  // ------------------------------------------------------------------ PUNCH
  {
    id: 'punch', title: 'Momtong jireugi: middle punch', cam: three(0, 0, 4, 30), venue: 'dojang',
    blurb: 'Fist at the hip, twist, punch forward to the height of the belly, and bring it back. Shadow and pad work only.',
    actors: pick('A'),
    init: { A: { ...pl('horseFists', 0, 'L', -0.25, 0) } },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0, 0.8, 0], d: 3.5, az: 110, el: 7 }, steps: [
      { of: 'init', dur: 0.01, hold: 0 },
      { of: 1, dur: 0.4, hold: 0.4, say: 'Fist at the hip' },
      { of: 2, dur: 0.16, hold: 0.4, say: 'Punch' },
      { of: 4, dur: 0.18, hold: 0.4, say: 'Pull back and switch' },
      { of: 2, dur: 0.18, hold: 0.6, say: 'And again' },
    ] },
    steps: [
      { cap: 'Make a fist', txt: 'Curl the fingers in tight, then fold the thumb OVER the fingers (never tucked inside). The punching part is the first two knuckles. Wrist straight.', dur: 0.6, hold: 3.0, cam: { at: [0.25, 0.8, -0.02], d: 0.5, az: 140, el: 28 },   // close on the right fist at the hip
        A: { pose: 'punchChamber', ...pl('punchChamber', 0, 'R', 0.11, -0.2) } },
      { cap: 'Chamber: fist at the hip', txt: 'Both fists rest at the hips, palms up, elbows back. The punching fist starts here every time.', dur: 0.7, hold: 2.8, cam: three(0, 0, 3.6, 40),
        A: { ...pl('punchChamber', 0, 'R', 0.11, -0.2) } },
      { hand: { title: 'These two knuckles hit', note: 'Palm down, wrist straight', on: 'rHand', az: 20, el: 42, d: 0.4, dots: [[-0.0268, 0.058, -0.001], [-0.0088, 0.0605, 0.001]] }, cap: 'Punch to the belly height', txt: 'Drive the fist straight out. The forearm turns over, so the palm ends facing down at the end. The other fist pulls back to its hip at the same time.', dur: 0.4, hold: 2.8, cam: side(0, 0, 3.6, 90),
        A: { ...pl('punchR', 0, 'R', 0.11, -0.2) }, marks: [spot(0.18, 1.0, -0.75, 'target: belly height', C.gold)] },
      { cap: 'Front view: line of the punch', txt: 'The fist travels on a straight line from the hip to the target, in front of the same-side shoulder. The shoulders stay level and relaxed.', dur: 0.4, hold: 2.8, cam: front(0, 0, 3.4),
        A: { ...pl('punchR', 0, 'R', 0.11, -0.2) } },
      { cap: 'Pull it back and switch', txt: 'Snap the fist back to the hip, then punch with the other hand. Slow and neat first, fast later. Never punch another child, only air, pads or a bag.', dur: 0.5, hold: 3.0, cam: three(0, 0, 3.6, 40),
        A: { ...pl('punchL', 0, 'R', 0.11, -0.2) } },
    ],
  },

  // ------------------------------------------------------------------ LOW BLOCK
  {
    id: 'lowblock', title: 'Arae makgi: low block', cam: three(0, 0, 4, 35), venue: 'dojang',
    blurb: 'The arm swings from the opposite ear down in front of the body to guard the belly and lower body.',
    actors: pick('A'),
    init: { A: { ...pl('frontRsides', 0, 'R', 0.11, -0.2) } },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0, 0.8, 0], d: 3.4, az: 150, el: 8 }, steps: [
      { of: 0, dur: 0.5, hold: 0.4, say: 'Front stance' },
      { of: 1, dur: 0.4, hold: 0.1, say: 'Fist to the other shoulder' },
      { of: 2, dur: 0.22, hold: 0.8, say: 'Sweep down' },
    ] },
    steps: [
      { cap: 'Ready in front stance', txt: 'Stand in front stance with the left fist at the hip. The blocking arm is the right arm today.', dur: 0.5, hold: 2.6,
        A: { ...pl('punchChamber', 0, 'R', 0.11, -0.2) } },
      { cap: 'Wind up: fist to the opposite shoulder', txt: 'Bring the right fist up and across, close to the LEFT shoulder, forearm in front of the chest. This is the "loading" position.', dur: 0.7, hold: 3.0, cam: front(0, 0, 3.2),
        A: { ...pl('lowBlockPrep', 0, 'R', 0.11, -0.2) } },
      { cap: 'Swing down and out', txt: 'Swing the fist down and forward, forearm first. At the end the fist is about a fist-width above the thigh, in front of the body, and the arm is slightly bent.', dur: 0.5, hold: 3.0, cam: three(0, 0, 3.6, 30),
        A: { ...pl('lowBlock', 0, 'R', 0.11, -0.2) }, marks: [spot(0.12, 0.55, -0.55, 'block ends here', C.gold)] },
      { cap: 'Side view: where it ends', txt: 'The fist stops above the front thigh, not out in the air. The blocking edge is the outside of the forearm, near the wrist.', dur: 0.5, hold: 3.0, cam: side(0, 0, 3.4, 90),
        A: { ...pl('lowBlock', 0, 'R', 0.11, -0.2) } },
      { cap: 'Partner drill (safe)', txt: 'The parent points a soft pad or a slow open hand at the child\'s belly. The child blocks it down with the forearm. Slow speed, light touch, no hard hits.', dur: 0.6, hold: 3.0, cam: three(0, -0.5, 5, 40) },
    ],
  },

  // ------------------------------------------------------------------ MID AND HIGH BLOCKS
  {
    id: 'blocks', title: 'Middle and high blocks', cam: three(0, 0, 4, 35), venue: 'dojang',
    blurb: 'Momtong makgi guards the chest. Eolgul makgi lifts the forearm above the head.',
    actors: pick('A'),
    init: { A: { ...pl('frontRsides', 0, 'R', 0.11, -0.2) } },
    steps: [
      { cap: 'Middle block: load', txt: 'Start with the right fist at the left hip side, forearm across the belly. Left fist at the hip.', dur: 0.6, hold: 2.8, cam: front(0, 0, 3.2),
        A: { ...pl('midBlockPrep', 0, 'R', 0.11, -0.2) } },
      { cap: 'Middle block: finish', txt: 'Swing the forearm up and out so the arm bends about 90 degrees. The fist ends at shoulder height, the forearm is upright, the elbow is in front of the ribs.', dur: 0.5, hold: 3.0, cam: front(0, 0, 3.2),
        A: { ...pl('midBlock', 0, 'R', 0.11, -0.2) } },
      { cap: 'Middle block: side view', txt: 'From the side the fist is about a fist-width outside the shoulder and in front of it. Do not let the elbow go behind the body.', dur: 0.5, hold: 2.8, cam: side(0, 0, 3.4, 90),
        A: { ...pl('midBlock', 0, 'R', 0.11, -0.2) } },
      { cap: 'High block: load', txt: 'For the face block, the right fist starts near the left hip, forearm across the belly.', dur: 0.5, hold: 2.8, cam: front(0, 0, 3.2),
        A: { ...pl('highBlockPrep', 0, 'R', 0.11, -0.2) } },
      { cap: 'High block: forearm up', txt: 'Lift the forearm until it is about a fist above the forehead, angled so a hit would slide off to the side. Look under your arm at the partner.', dur: 0.5, hold: 3.0, cam: front(0, 0, 3.2),
        A: { ...pl('highBlock', 0, 'R', 0.11, -0.2) }, marks: [spot(0.1, 1.55, -0.3, 'a fist above the forehead', C.gold)] },
    ],
  },

  // ------------------------------------------------------------------ AP CHAGI
  {
    id: 'apchagi', title: 'Ap chagi: front kick', cam: side(0, 0, 4.2, 90), venue: 'dojang',
    blurb: 'Knee up, snap the foot out with the toes pulled back, hit with the ball of the foot, bring it back, put it down.',
    actors: pick('A', 'P'),
    init: { A: { ...pl('fight', 0, 'L', -0.09, 0) }, P: { x: -0.2, z: -1.6, face: 180, pose: 'holdShield' } },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [-0.2, 0.8, -0.6], d: 4.4, az: 90, el: 7 }, trace: 'rFoot', pathFrom: 2, pathTo: 3, steps: [
      { of: 'init', dur: 0.5, hold: 0.3, say: 'Fighting stance' },
      { of: 1, dur: 0.2, hold: 0, say: 'Turn the standing foot' },
      { of: 2, dur: 0.3, hold: 0.03, say: 'Knee up' },
      { of: 3, dur: 0.15, hold: 0.06, say: 'Snap out' },
      { of: 4, dur: 0.2, hold: 0.04, say: 'Snap back' },
      { of: 5, dur: 0.4, hold: 0.6, say: 'Foot down' },
    ] },
    steps: [
      { cap: 'Start in your stance', txt: 'Left foot is in front on orange 1, right foot is behind on blue 2. Fists up. The parent holds the shield at belly height, one kick away.', dur: 0.6, hold: 2.8, cam: side(-0.2, -0.7, 5.2, 90),
        A: { ...pl('fight', 0, 'L', -0.09, 0) }, marks: feet({ ...pl('fight', 0, 'L', -0.09, 0) }, [2, 1]) },
      { cap: 'Step 1: the standing foot', txt: 'Step 1: the LEFT foot stays planted flat, knee soft. Bring the RIGHT foot up next to it, balanced on the left leg.', foot: { f: 'L', n: 1, say: 'stays planted, flat', still: true }, dur: 0.8, hold: 2.8,
        A: { ...pl('kickStand', 0, 'L', -0.09, 0) } },
      { cap: 'Step 2: knee up (chamber)', txt: 'Step 2: the LEFT foot stays flat. Lift the right KNEE up and forward to belly height, the shin hanging, toes pulled back. This is the chamber. A good kick is ready here.', foot: { f: 'L', say: 'standing foot', still: true }, dur: 0.8, hold: 3.0,
        A: { ...pl('apChamber', 0, 'L', -0.09, 0) } },
      { cap: 'Step 3: snap out', txt: 'Step 3: snap the lower leg forward, like flicking a ball. Pull the toes back and hit with the ball of the foot (the part just behind the toes). Hips push forward a little.', dur: 0.35, hold: 3.0,
        A: { ...pl('apKick', 0, 'L', -0.09, 0) }, P: { pose: 'holdShield', x: -0.2, z: -1.55 }, marks: [spot(0.09, 1.0, -0.95, 'ball of the foot hits here', C.gold)] },
      { cap: 'Step 4: snap back', txt: 'Step 4: bring the foot straight back to the chamber, as fast as it went out. Do not drop the leg.', dur: 0.4, hold: 2.4,
        A: { ...pl('apChamber', 0, 'L', -0.09, 0) } },
      { cap: 'Step 5: set the foot down', txt: 'Step 5: set the RIGHT foot down softly, on the toes first, back where it started (blue 2) or one step in front. Knees bend as you land. Back to guard.', foot: { f: 'R', say: 'down softly, toes first' }, dur: 0.8, hold: 3.0, cam: side(-0.2, -0.7, 5.2, 90),
        A: { ...pl('fight', 0, 'L', -0.09, 0) } },
    ],
  },

  // ------------------------------------------------------------------ DOLLYEO CHAGI
  {
    id: 'dollyeo', title: 'Dollyeo chagi: roundhouse kick', cam: three(0, 0, 4.4, 55), venue: 'dojang',
    blurb: 'The most used kick. The standing foot turns, the hips turn, the leg swings round and hits with the top of the foot.',
    actors: pick('A', 'P'),
    init: { A: { ...pl('fight', 0, 'L', -0.09, 0) }, P: { x: -0.1, z: -1.7, face: 180, pose: 'holdShield' } },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [-0.1, 0.8, -0.5], d: 4.4, az: 70, el: 10 }, trace: 'rFoot', pathFrom: 1, pathTo: 2, steps: [
      { of: 'init', dur: 0.5, hold: 0.3, say: 'Fighting stance' },
      { of: 2, dur: 0.4, hold: 0.03, say: 'Turn the foot, knee up' },
      { of: 3, dur: 0.18, hold: 0.08, say: 'Swing and snap' },
      { of: 2, dur: 0.25, hold: 0.05, say: 'Fold it back' },
      { of: 4, dur: 0.4, hold: 0.6, say: 'Foot down' },
    ] },
    steps: [
      { cap: 'Start in your stance', txt: 'Left foot on orange 1 in front, right foot on blue 2 behind. The kicking leg is the BACK leg (right).', dur: 0.6, hold: 2.8, cam: hi(0, -0.3, 3.8, 70),
        A: { ...pl('fight', 0, 'L', -0.09, 0) }, marks: feet({ ...pl('fight', 0, 'L', -0.09, 0) }, [2, 1]) },
      { cap: 'Step 1: turn the standing foot', txt: 'Step 1: the front (LEFT) foot pivots on the ball of the foot until the heel points to the target (about 100 degrees). The knee turns with it. This pivot protects the knee.', foot: { f: 'L', n: 1, say: 'heel to the target', still: true }, dur: 0.8, hold: 3.2, cam: { at: [-0.09, 0.6, -0.1], d: 3.4, az: -110, el: 18 },
        A: { ...pl('dollyeoChamber', 0, 'L', -0.09, 0) } },
      { cap: 'Step 2: knee up and out', txt: 'Step 2: lift the right knee up and out to the side, to belly height, with the shin hanging and the hips turning.', dur: 0.6, hold: 3.0, cam: three(0, 0, 3.6, 70),
        A: { ...pl('dollyeoChamber', 0, 'L', -0.09, 0) } },
      { cap: 'Step 3: swing and snap', txt: 'Step 3: the hips turn all the way and the lower leg snaps across. Toes point away; hit with the top of the foot (instep). Hit the belly of the shield only.', dur: 0.35, hold: 3.2, cam: three(-0.1, -0.7, 4.6, 70),
        A: { ...pl('dollyeoKick', 0, 'L', -0.09, 0) }, P: { pose: 'holdShield', x: -0.1, z: -1.55 }, marks: [spot(-0.45, 0.98, -0.78, 'instep hits the shield', C.gold)] },
      { cap: 'Step 4: bring it back', txt: 'Step 4: pull the leg back along the same path to the chamber, turn the standing foot back, and set the foot down in your stance.', dur: 0.8, hold: 3.0, cam: three(0, -0.4, 4.2, 70),
        A: { ...pl('fight', 0, 'L', -0.09, 0) } },
      { cap: 'Safety: no kicks to the head', txt: 'Kids kick the body or the shield only. Head-height kicks are not for young children, and never kick a partner who is not holding a shield.', dur: 0.4, hold: 3.0, cam: three(0, 0, 4.4, 55) },
    ],
  },

  // ------------------------------------------------------------------ YEOP CHAGI
  {
    id: 'yeop', title: 'Yeop chagi: side kick', cam: { at: [0.4, 0.8, -0.2], d: 4.2, az: 15, el: 10 }, venue: 'dojang',
    blurb: 'Turn side-on, knee up, and push the blade of the foot straight out. Heel and edge lead.',
    actors: pick('A', 'P'),
    init: { A: { ...pl('fight', 0, 'L', -0.09, 0) }, P: { x: 0.9, z: -0.5, face: 90, pose: 'holdShield' } },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0.4, 0.8, -0.2], d: 4.2, az: 15, el: 9 }, trace: 'rFoot', pathFrom: 1, pathTo: 2, steps: [
      { of: 'init', dur: 0.5, hold: 0.3, say: 'Side-on' },
      { of: 2, dur: 0.4, hold: 0.05, say: 'Knee up to the chest' },
      { of: 3, dur: 0.2, hold: 0.12, say: 'Push out' },
      { of: 2, dur: 0.28, hold: 0.05, say: 'Fold it back' },
      { of: 4, dur: 0.4, hold: 0.6, say: 'Foot down' },
    ] },
    steps: [
      { cap: 'Side-on to the target', txt: 'The target is at your right side today. Stand with feet apart and the body turned so your left shoulder points at the target.', dur: 0.6, hold: 2.8, cam: { at: [0.4, 0.8, -0.2], d: 4.2, az: 15, el: 10 },
        A: { ...pl('fight', 0, 'L', -0.09, 0) } },
      { cap: 'Step 1: turn the standing foot', txt: 'Step 1: the standing (LEFT) foot turns so the toes point away from the target (about 90 degrees). Bend the knee a little.', foot: { f: 'L', n: 1, say: 'turns, toes away', still: true }, dur: 0.8, hold: 3.0, cam: { at: [0.35, 0.75, -0.2], d: 3.8, az: 15, el: 14 },
        A: { ...pl('yeopChamber', 0, 'L', -0.09, 0) } },
      { cap: 'Step 2: knee up to the chest', txt: 'Step 2: lift the right knee up, the shin hanging and the foot turned, so the sole points to the target. This is the chamber.', dur: 0.6, hold: 3.0, cam: { at: [0.35, 0.75, -0.2], d: 3.8, az: 15, el: 8 },
        A: { ...pl('yeopChamber', 0, 'L', -0.09, 0) } },
      { cap: 'Step 3: push out', txt: 'Step 3: push the heel and the blade (outside edge) of the foot straight at the target. The body leans away a little, hips turned. Look at the target over the shoulder.', dur: 0.4, hold: 3.2, cam: { at: [0.45, 0.8, -0.3], d: 4.0, az: 10, el: 8 },
        A: { ...pl('yeopKick', 0, 'L', -0.09, 0) }, P: { pose: 'holdShield' }, marks: [spot(0.75, 1.0, -0.5, 'blade of the foot', C.gold)] },
      { cap: 'Step 4: bring back and land', txt: 'Step 4: bend the knee back to the chamber and set the foot down. Keep your eyes on the target all the time. Go slow before fast.', dur: 0.8, hold: 3.0, cam: { at: [0.4, 0.8, -0.2], d: 4.2, az: 15, el: 10 },
        A: { ...pl('fight', 0, 'L', -0.09, 0) } },
    ],
  },

  // ------------------------------------------------------------------ AXE KICK
  {
    id: 'axe', title: 'Naeryeo chagi: axe kick (older kids)', cam: side(0, 0, 4.2, 90), venue: 'dojang',
    blurb: 'Lift the straight leg up, then drop the heel down like an axe onto a pad held at chest height. Ages 9 and up, with good flexibility.',
    actors: pick('A', 'P'),
    init: { A: { ...pl('fight', 0, 'L', -0.09, 0) }, P: { x: -0.1, z: -1.5, face: 180, pose: 'holdPadHigh' } },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0, 0.9, -0.2], d: 4.2, az: 90, el: 7 }, trace: 'rFoot', pathFrom: 1, pathTo: 2, steps: [
      { of: 'init', dur: 0.5, hold: 0.3, say: 'Fighting stance' },
      { of: 1, dur: 0.35, hold: 0.03, say: 'Leg up' },
      { of: 2, dur: 0.2, hold: 0.15, say: 'Drop the heel' },
      { of: 3, dur: 0.45, hold: 0.6, say: 'Land in stance' },
    ] },
    steps: [
      { cap: 'Only after warm-up and stretching', txt: 'The axe kick needs warm hamstrings and hips. Do it at the end of a good warm-up, never cold, and keep the kick small for young children.', dur: 0.6, hold: 3.2,
        A: { ...pl('fight', 0, 'L', -0.09, 0) } },
      { cap: 'Step 1: leg up', txt: 'Step 1: stand on the LEFT foot and lift the right leg straight up in front, as high as is comfy. Toes pulled back, standing knee soft.', foot: { f: 'L', say: 'standing foot', still: true }, dur: 0.8, hold: 3.0,
        A: { ...pl('axeUp', 0, 'L', -0.09, 0) } },
      { cap: 'Step 2: drop the heel', txt: 'Step 2: drop the heel down onto the top of the pad, which the parent holds about chest height. The heel falls; the knee does not bang down.', dur: 0.4, hold: 3.0,
        A: { ...pl('axeDown', 0, 'L', -0.09, 0) }, marks: [spot(0.09, 1.2, -0.7, 'heel comes down here', C.gold)] },
      { cap: 'Step 3: land in stance', txt: 'Step 3: set the foot down softly in front, bend the knees, and go back into guard. Stop if the back of the leg pulls or hurts.', dur: 0.8, hold: 3.0,
        A: { ...pl('fight', 0, 'L', -0.09, 0) } },
    ],
  },

  // ------------------------------------------------------------------ DWI CHAGI
  {
    id: 'backkick', title: 'Dwi chagi: back kick (older kids)', cam: three(0, 0, 4.4, 50), venue: 'dojang',
    blurb: 'Turn your back, look over the shoulder, and drive the heel straight back. A skill for ages 10 and up, learned with an instructor.',
    actors: pick('A', 'P'),
    init: { A: { ...pl('fight', 0, 'L', -0.09, 0) }, P: { x: -0.1, z: 1.7, face: 0, pose: 'holdShield' } },
    steps: [
      { cap: 'Start side-on, target behind', txt: 'This kick is aimed at a target BEHIND you, so first learn it slowly with a coach. The parent holds the shield low and still.', dur: 0.6, hold: 3.0, cam: side(0, 0.6, 4.4, 90),
        A: { ...pl('fight', 0, 'L', -0.09, 0) } },
      { cap: 'Step 1: look over the shoulder', txt: 'Step 1: turn the head and chest, looking over your right shoulder at the target. Keep the feet planted.', dur: 0.7, hold: 3.0, cam: three(0, 0.2, 4.0, 60),
        A: { ...pl('backChamber', 0, 'L', -0.09, 0) } },
      { cap: 'Step 2: drive the heel back', txt: 'Step 2: lean forward a little and push the heel straight back at the shield, toes pulled back. The kicking leg is straight at the end.', dur: 0.5, hold: 3.2, cam: side(0, 0.6, 4.2, 90),
        A: { ...pl('backSpin', 0, 'L', -0.09, 0) }, marks: [spot(0.09, 0.8, 0.85, 'heel hits the shield', C.gold)] },
      { cap: 'Step 3: bring it back and turn round', txt: 'Step 3: bend the knee, bring the foot down and turn back to face the partner. Never kick without looking at the target.', dur: 0.8, hold: 3.0, cam: side(0, 0.6, 4.2, 90),
        A: { ...pl('fight', 0, 'L', -0.09, 0) } },
    ],
  },

  // ------------------------------------------------------------------ SHIELD WORK
  {
    id: 'shield', title: 'Kick-shield work with a parent', cam: three(0, -0.7, 5.4, 55), venue: 'dojang',
    blurb: 'How a parent holds the shield, stands, and gives the child a safe target. Light, controlled contact.',
    actors: pick('A', 'P'),
    init: { A: { ...pl('fight', 0, 'L', -0.09, 0.3) }, P: { x: -0.1, z: -1.8, face: 180, pose: 'holdShield' } },
    steps: [
      { cap: 'Parent: stand side-on, knees soft', txt: 'Stand with one foot a little behind the other and knees soft, like a bouncy chair. Hold the shield with BOTH hands, close to your body, at your child\'s belly height.', dur: 0.8, hold: 3.4, cam: three(-0.1, -1.8, 4.2, 45),
        marks: feet({ x: -0.1, z: -1.8, face: 180, pose: 'holdShield' }, [1, 2]) },
      { cap: 'Safe distance', txt: 'Stand one kick away: about one long step plus a leg length from the child (roughly 1.2 m for a 10-year-old). Too close and the child cannot kick; too far and they overbalance.', dur: 0.8, hold: 3.2, cam: top(0, -0.8, 5),
        marks: [{ t: 'arrow', pts: [[0.35, -0.1], [0.35, -1.1]], c: C.gold, y: 0.03, label: 'about 1.2 m', ly: 0.5 }] },
      { cap: 'Child kicks, parent pushes forward', txt: 'The child kicks the CENTRE of the shield. At the touch, lean into the kick a little to absorb it. Keep the shield still and the arms bent.', dur: 0.4, hold: 3.0, cam: side(-0.1, -0.8, 5.0, 90),
        A: { ...pl('apKick', 0, 'L', -0.09, 0.3) }, P: { pose: 'holdShield', x: -0.1, z: -1.7 }, marks: [spot(0.09, 1.0, -0.65, 'centre of the shield', C.gold)] },
      { cap: 'Reset after every kick', txt: 'Call "reset". The child lands in the stance, the parent steps back to the starting spot. A calm pause between kicks teaches control.', dur: 0.8, hold: 2.8,
        A: { ...pl('fight', 0, 'L', -0.09, 0.3) }, P: { pose: 'holdShield', x: -0.1, z: -1.8 } },
      { cap: 'Low shield: low kicks only', txt: 'Hold the shield low (hip height) for beginners and for tired legs. Never hold it at head height for children.', dur: 0.8, hold: 3.0, cam: three(-0.1, -1.0, 4.6, 40),
        P: { pose: 'holdLowShield', x: -0.1, z: -1.8 } },
      { cap: 'Stop rules', txt: 'Stop right away if the child loses balance, looks away, or kicks too hard. Hydrate often. Keep sessions to short rounds of 30 seconds with rests.', dur: 0.5, hold: 3.0, cam: three(0, -0.7, 5.4, 55) },
    ],
  },

  // ------------------------------------------------------------------ PADS
  {
    id: 'pads', title: 'Hand-pad reaction drill', cam: three(0, -0.7, 5, 45), venue: 'dojang',
    blurb: 'The parent shows a pad, the child reacts with a punch or kick. Builds speed and focus without hitting a person.',
    actors: pick('A', 'PP'),
    init: { A: { ...pl('fight', 0, 'L', -0.09, 0.3) }, PP: { x: -0.1, z: -1.5, face: 180, pose: 'holdPads' } },
    steps: [
      { cap: 'Parent holds two pads', txt: 'Hold the pads in front of your chest with the faces toward the child, elbows soft. The child starts in guard. Say "ready".', dur: 0.8, hold: 3.0, cam: three(-0.1, -0.8, 4.4, 40) },
      { cap: 'Show the target', txt: 'Raise ONE pad and say its name ("left!" or "right!"). The child punches that pad once and returns to guard.', dur: 0.4, hold: 3.0, cam: side(-0.1, -0.8, 4.6, 90),
        A: { ...pl('punchR', 0, 'R', 0.11, 0.2) }, marks: [] },
      { cap: 'Punch the middle of the pad', txt: 'Aim at the centre ring. A neat, light punch scores more than a hard one. The parent tilts the pad slightly toward the fist so the wrist stays straight.', dur: 0.4, hold: 3.0, cam: three(-0.1, -0.8, 4.4, 40),
        A: { ...pl('punchL', 0, 'R', 0.11, 0.2) } },
      { cap: 'Kick the low pad', txt: 'Hold one pad low, at the hip, and call "kick". The child does a front kick with the ball of the foot. Never hold a pad above the shoulders for kids.', dur: 0.6, hold: 3.0, cam: side(-0.1, -0.8, 5.0, 90),
        A: { ...pl('apKickLow', 0, 'L', -0.09, 0.3) }, PP: { pose: 'holdPads' } },
      { cap: 'Mix it up, then rest', txt: 'Mix calls for 20 seconds, then rest for 20 seconds. Three rounds are plenty. Praise focus and clean form.', dur: 0.8, hold: 3.0,
        A: { ...pl('fight', 0, 'L', -0.09, 0.3) } },
    ],
  },

  // ------------------------------------------------------------------ POOMSAE
  {
    id: 'poomsae', title: 'Taegeuk il-jang: first moves', cam: top(0, 0, 8), venue: 'dojang',
    blurb: 'A pattern (poomsae) is a dance of blocks and punches along a line. A simplified first look at the Taegeuk 1 line; your instructor teaches the full pattern.',
    actors: pick('A'),
    init: { A: { ...pl('junbi', 90, 'R', 0.1, 0) } },
    steps: [
      { cap: 'The line of the pattern', txt: 'Taegeuk 1 walks along an "I" shaped line on the floor. We show a simplified start: your instructor or the official poomsae book gives the exact full pattern.', dur: 0.6, hold: 3.4, cam: top(0, 0, 8),
        A: { ...pl('junbi', 90, 'R', 0.1, 0) }, marks: [{ t: 'arrow', pts: [[3.2, 0], [-3.2, 0]], c: C.gold, y: 0.03, w: 0.1, label: 'the line of the pattern', ly: 0.5 }, { t: 'zone', x0: -0.3, z0: -0.3, x1: 0.3, z1: 0.3, c: C.good, o: 0.5, label: 'Start', ls: 0.4 }] },
      { cap: 'Ready: junbi at the start', txt: 'Start at the middle of the line, facing the front, in ready stance. Bow to the instructor, then begin.', dur: 0.6, hold: 3.0, cam: top(0, 0, 6),
        A: { ...pl('junbi', 0, 'R', 0.1, 0) }, marks: feet({ ...pl('junbi', 0, 'R', 0.1, 0) }, [1, 2]) },
      { cap: 'Move 1: turn left, low block', feet: { A: [2, 1] }, txt: 'Turn 90 degrees to the left. Step the LEFT foot out and block low with the left arm in a front stance. The RIGHT foot stays behind.', foot: [{ f: 'L', n: 1, say: 'out, turn to the left' }, { f: 'R', n: 2, say: 'stays behind', still: true }], dur: 1.2, hold: 3.4, cam: top(-0.5, 0, 6),
        A: { ...pl('lowBlockL', 90, 'L', -0.45, 0) } },
      { cap: 'Move 2: step, punch', feet: { A: [3, 2] }, txt: 'Step forward with the RIGHT foot and punch to the belly with the right fist, in front stance. It lands one long step ahead.', foot: { f: 'R', n: 3, say: 'one long step ahead' }, dur: 1.0, hold: 3.4, cam: top(-1.0, 0, 6),
        A: { ...pl('punchR', 90, 'R', -1.3, 0) } },
      { cap: 'Move 3: turn round, low block', feet: { A: [4, 5] }, txt: 'Turn 180 degrees on the spot. The left foot is now in front, on footprint 5. Block low with the left arm. Stay on the same line.', dur: 1.4, hold: 3.4, cam: top(-0.5, 0, 6),
        A: { ...pl('lowBlockL', -90, 'L', -0.8, 0) } },
      { cap: 'Move 4: step, punch', feet: { A: [6, 5] }, txt: 'Step forward with the RIGHT foot and punch. The pattern goes on with more blocks and punches, then ends back at the start spot. Practise a few moves at a time.', foot: { f: 'R', say: 'one long step ahead' }, dur: 1.0, hold: 3.4, cam: top(0.0, 0, 6),
        A: { ...pl('punchR', -90, 'R', -0.05, 0) } },
    ],
  },

  // ------------------------------------------------------------------ COUNTING
  {
    id: 'count', title: 'Counting in Korean', cam: front(0, 0, 4.2), venue: 'dojang',
    blurb: 'Hana, dul, set... Count the repetitions aloud, one punch per count. A friendly way to learn the language of the dojang.',
    actors: pick('A'),
    init: { A: { ...pl('punchChamber', 0, 'R', 0.11, -0.2) } },
    steps: [
      { cap: 'Hana (1)', txt: '"Hana" means one. Punch with the right fist and say it out loud together: ha-na.', dur: 0.4, hold: 2.4, A: { ...pl('punchR', 0, 'R', 0.11, -0.2) }, marks: [lab('1  Hana', 0.8, 1.4, 0, 0.5)] },
      { cap: 'Dul (2)', txt: '"Dul" means two. Left fist punches, right fist goes back.', dur: 0.4, hold: 2.4, A: { ...pl('punchL', 0, 'R', 0.11, -0.2) }, marks: [lab('2  Dul', 0.8, 1.4, 0, 0.5)] },
      { cap: 'Set (3)', txt: '"Set" means three. Right again.', dur: 0.4, hold: 2.4, A: { ...pl('punchR', 0, 'R', 0.11, -0.2) }, marks: [lab('3  Set', 0.8, 1.4, 0, 0.5)] },
      { cap: 'Net (4), Daseot (5)', txt: '"Net" is four and "daseot" is five. Keep going, switching hands each time.', dur: 0.4, hold: 2.4, A: { ...pl('punchL', 0, 'R', 0.11, -0.2) }, marks: [lab('4  Net', 0.8, 1.4, 0, 0.5), lab('5  Daseot', 0.8, 1.0, 0, 0.5)] },
      { cap: 'Yeoseot (6) to Yeol (10)', txt: 'Yeoseot 6, ilgop 7, yeodeol 8, ahop 9, yeol 10. Use a clear voice and count with a steady beat.', dur: 0.6, hold: 3.0, A: { pose: 'junbi', ...pl('junbi', 0, 'R', 0.11, -0.2) }, marks: [lab('6 yeoseot · 7 ilgop · 8 yeodeol · 9 ahop · 10 yeol', 0, 1.7, 0, 0.42)] },
    ],
  },

  // ------------------------------------------------------------------ FLEXIBILITY
  {
    id: 'flex', title: 'Safe flexibility', cam: three(0, 0, 4.2, 40), venue: 'dojang',
    blurb: 'Gentle stretches held without bouncing. No forced splits, ever: growing bones and muscles need time.',
    actors: pick('A'),
    init: { A: { ...pl('relaxed', 0, 'R', 0.11, 0) } },
    steps: [
      { cap: 'Warm first, then stretch', txt: 'Always warm up for 5 to 10 minutes first (jogging, jumping jacks). Stretching cold muscles is how kids get strains.', dur: 0.6, hold: 3.0, A: { pose: 'jackOpen' } },
      { cap: 'Forward fold (hamstrings)', txt: 'Feet hip width, knees soft. Slowly fold forward and let the arms hang. Hold 20 seconds, breathe out. Stop at a comfy stretch, never a pain.', dur: 1.0, hold: 3.2, cam: side(0, 0, 3.6, 90),
        A: { pose: 'forwardFold' } },
      { cap: 'Quad stretch (front of thigh)', txt: 'Hold the left ankle behind you, knees close together, back straight. Hold 20 seconds, then switch legs.', dur: 0.8, hold: 3.0, cam: side(0, 0, 3.4, 90),
        A: { pose: 'quadStretch' } },
      { cap: 'Low lunge (hip stretch)', txt: 'Step one foot forward into a lunge, back knee down or hovering, hands on the front thigh. Keep the front knee over the ankle. 20 seconds each side.', dur: 0.9, hold: 3.0, cam: side(0, 0, 3.8, 90),
        A: { ...pl('lungeStretch', 0, 'R', 0.1, -0.4) } },
      { cap: 'Never force the splits', txt: 'Do not push, bounce or have someone press your child into a split. Flexibility grows slowly over months. Growth plates can be hurt by forcing.', dur: 0.6, hold: 3.4, cam: front(0, 0, 4.2), A: { pose: 'relaxed' } },
    ],
  },

  // ------------------------------------------------------------------ WARM-UP
  {
    id: 'warmup', title: 'Warm-up moves', cam: three(0, 0, 3.8, 150), venue: 'dojang',
    blurb: 'Each move at real speed, then slowly, then together with a counter: wake up the whole body before any kicking.',
    actors: pick('A'),
    init: { A: { ...pl('relaxed', 0, 'R', 0.11, 0) } },
    // `move` names a repeating move in moves.js. Tap "Keep repeating" on the picture to stay on one move.
    steps: [
      { cap: 'High knees', txt: 'Start with a light jog, then lift the knees to the belly for 20 seconds. Bounce lightly on the balls of the feet.', move: 'highKnees' },
      { cap: 'Jumping jacks', txt: 'Jump the feet wide and the arms overhead, then back together. 20 jumps. Land softly on bent knees.', move: 'jacks' },
      { cap: 'Arm circles', txt: 'Big slow circles with both arms, forward then backward. 10 each way. Keep the neck relaxed.', move: 'armCircles' },
      { cap: 'Hip twists', txt: 'Feet hip width, twist the chest side to side with loose arms. 10 each way. Keep the feet still.', move: 'twists' },
      { cap: 'Squat and stand', txt: 'Sit into a squat, chest up, knees over the toes, then stand. 10 slow squats. Heels stay on the floor.', move: 'squats' },
      { cap: 'Leg swings', txt: 'Hold a wall. Swing one long leg forward and back, easily, 8 times each. Never force the height.', move: 'legSwings' },
      { cap: 'Easy practice kicks', txt: 'Finish with five slow, low front kicks on each leg, holding the balance. Slow and light, no power yet.', move: 'softKicks' },
    ],
  },

  // ------------------------------------------------------------------ GEAR
  {
    id: 'gear', title: 'Protective gear', cam: three(0, 0, 3.8, 20), venue: 'dojang',
    blurb: 'What a child wears for light-contact partner drills and sparring classes. Fit matters more than brand.',
    actors: pick('G', 'B'),
    init: { G: { x: -0.5, z: 0, face: 0, pose: 'attention' }, B: { x: 0.7, z: 0.0, face: 0, pose: 'attention' } },
    steps: [
      { cap: 'Dobok and belt', txt: 'The uniform (dobok) should fit loosely so the child can kick. Tie the belt with a flat knot, ends of equal length. Wash it often.', dur: 0.7, hold: 2.8, cam: three(-0.5, 0, 3.0, 150), G: { pose: 'attention' } },
      { cap: 'Chest guard (hogu)', txt: 'The chest guard covers the belly and chest. It should reach from the collar bones to the hips and be snug, with the straps tight.', dur: 0.7, hold: 3.0, cam: front(-0.5, 0, 3.0), marks: [lab('Chest guard', -0.5, 1.45, 0, 0.36)] },
      { cap: 'Headgear and mouthguard', txt: 'Headgear protects when you spar, but it is not a reason to hit the head. A fitted mouthguard is a must for sparring classes. Check your club or federation.', dur: 0.7, hold: 3.0, cam: { at: [-0.5, 1.1, 0], d: 2.2, az: 180, el: 6 }, marks: [lab('Headgear + mouthguard', -0.5, 1.7, 0, 0.36)] },
      { cap: 'Shin and forearm guards, gloves', txt: 'Shin guards and forearm guards stop bruises. Light gloves protect the knuckles. Groin guard for boys, and a pelvic protector for girls if the club asks.', dur: 0.7, hold: 3.2, cam: front(-0.5, 0, 3.0), marks: [lab('Shin + forearm guards', -0.5, 0.7, 0, 0.36)] },
      { cap: 'Fit check with a partner', txt: 'Two children in full gear, same size and weight if possible. Always with an instructor watching. Gear rules differ by club and federation: check yours.', dur: 0.9, hold: 3.4, cam: three(0, 0, 4.6, 70),
        G: { x: -0.8, z: 0, face: 270, pose: 'fight' }, B: { x: 0.8, z: 0, face: 90, pose: 'fight' } },
    ],
  },

  // ------------------------------------------------------------------ RULES
  {
    id: 'sparrules', title: 'Sparring rules for kids (overview)', cam: { at: [0, 0, 0], d: 12, az: 0, el: 70 }, venue: 'dojang',
    blurb: 'An easy picture of what light-contact kids\' sparring usually looks like. Rules vary by federation and club: always check yours.',
    actors: pick('G', 'B', 'C'),
    init: { G: { x: -1.1, z: 0, face: 270, pose: 'fight' }, B: { x: 1.1, z: 0, face: 90, pose: 'fight' }, C: { x: 0, z: 2.0, face: 180, pose: 'attention' } },
    steps: [
      { cap: 'A small mat area', txt: 'Kids spar on an area marked on the mat, usually smaller than the full 8 by 8 metres used by adults. The referee stands at the edge.', dur: 0.8, hold: 3.2, cam: { at: [0, 0, 0], d: 12, az: 0, el: 70 },
        marks: [{ t: 'zone', x0: -3, z0: -3, x1: 3, z1: 3, c: C.red, o: 0.2, label: 'Sparring area (varies)', ls: 0.5 }] },
      { cap: 'Body targets only', txt: 'For young children, points are given only for controlled kicks to the chest guard (trunk). Check your club or federation for the exact age rules on head contact.', dur: 0.8, hold: 3.4, cam: { at: [0.3, 1.0, 0], d: 4.2, az: 0, el: 10 },
        marks: [spot(1.1, 1.0, 0, 'trunk: allowed', C.good), spot(1.1, 1.65, 0, 'head: check your rules', C.out)] },
      { cap: 'Light contact, control first', txt: 'In class, we teach light touches and control. Stopping a kick on the guard is better than hitting hard. Hard contact is never the goal.', dur: 0.8, hold: 3.2, cam: front(0, 0, 4.6) },
      { cap: 'Rest, referee and respect', txt: 'Bow before and after. Stop on "kalyeo" (break). Rounds are short with rests. A child who feels dizzy or has a head knock stops at once (see the safety page).', dur: 0.7, hold: 3.4, cam: { at: [0, 0.8, 0.8], d: 7, az: 20, el: 22 } },
    ],
  },

  // ------------------------------------------------------------------ SMALL SPACE
  {
    id: 'space', title: 'Training in a small space', cam: { at: [0, 0.4, 0], d: 6.5, az: 25, el: 30 }, venue: 'room',
    blurb: 'A living-room corner, a terrace or a society hall: how to make a safe training square.',
    actors: pick('A', 'P'),
    init: { A: { ...pl('fight', 0, 'L', -0.09, 0.5) }, P: { x: -0.1, z: -0.9, face: 180, pose: 'holdLowShield' } },
    steps: [
      { cap: 'A 2 by 2 metre square', txt: 'Mark a square about 2 m by 2 m with tape or a mat. Push the table and chairs back. This is enough for stances, blocks and slow kicks.', dur: 0.8, hold: 3.2, cam: { at: [0, 0.4, 0], d: 7, az: 20, el: 40 },
        marks: [{ t: 'zone', x0: -1.1, z0: -1.1, x1: 1.1, z1: 1.1, c: C.good, o: 0.25, label: '2 m x 2 m', ls: 0.5 }] },
      { cap: 'Look up and look round', txt: 'Check the ceiling fan, lamps, shelves and glass. Keep 1 m of clear space above and around for kicks. Open doors and windows, never train on a wet floor.', dur: 0.8, hold: 3.2, cam: { at: [0, 1.4, 0], d: 6.5, az: -30, el: 18 } },
      { cap: 'Mat or non-slip floor', txt: 'A foam mat or yoga mat stops slipping, but it can bunch up. Train barefoot on a mat, or in socks with grip on a clean non-slip floor. No polished floors in bare socks.', dur: 0.8, hold: 3.2, cam: { at: [0, 0.2, 0], d: 4.5, az: 0, el: 50 } },
      { cap: 'Low kicks, slow patterns', txt: 'In small spaces do stances, blocks, punches and low slow kicks. Keep the shield low and use soft pads. Save high or spinning kicks for a bigger space.', dur: 0.8, hold: 3.4, cam: { at: [0, 0.8, -0.3], d: 4.4, az: -90, el: 8 },
        A: { ...pl('apKickLow', 0, 'L', -0.09, 0.5) } },
      { cap: 'Quiet neighbours', txt: 'Training on the floor of a flat can be loud. Use a thick mat, land softly, and keep to daytime hours. Count in a normal voice.', dur: 0.7, hold: 3.0, cam: { at: [0, 0.4, 0], d: 6.5, az: 25, el: 30 }, A: { ...pl('fight', 0, 'L', -0.09, 0.5) } },
    ],
  },

  // ------------------------------------------------------------------ YARD
  {
    id: 'yard', title: 'Training outdoors', cam: { at: [0, 0.4, 0], d: 10, az: 25, el: 25 }, venue: 'yard',
    blurb: 'A society courtyard or terrace: surface, sun, shade, water and soft mats.',
    actors: pick('A', 'P'),
    init: { A: { ...pl('fight', 0, 'L', -0.09, 0.5) }, P: { x: -0.1, z: -1.1, face: 180, pose: 'holdShield' } },
    steps: [
      { cap: 'Pick a flat, clean surface', txt: 'Concrete and tiles are hard: lay down a puzzle mat or train on grass. Sweep away stones and glass first.', dur: 0.8, hold: 3.2, cam: { at: [0, 0, 0], d: 14, az: 0, el: 55 },
        marks: [{ t: 'zone', x0: -4, z0: -4, x1: 4, z1: 4, c: C.blue, o: 0.18, label: 'Mat area', ls: 0.5 }] },
      { cap: 'Sun, heat and water', txt: 'Train in the early morning or late afternoon. Take a water break every 10 to 15 minutes. Stop if the child is dizzy, flushed or very tired.', dur: 0.8, hold: 3.2, cam: { at: [0, 0.4, 0], d: 10, az: 25, el: 25 } },
      { cap: 'Check the surface when kicking', txt: 'Grass can hide holes, and mats can slide on concrete. Spin and pivot kicks are better indoors on a smooth, grippy mat.', dur: 0.8, hold: 3.2, cam: { at: [0, 0.6, -0.2], d: 4.4, az: 90, el: 8 }, A: { ...pl('apChamber', 0, 'L', -0.09, 0.5) } },
    ],
  },
];

export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
