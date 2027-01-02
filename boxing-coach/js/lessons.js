// 3D lessons. Each lesson is a short animation made of steps. Coordinates are in metres: the child (A) starts at the origin facing -z
// (away from the camera when the camera is "behind"). A = you (right-handed, orthodox stance: LEFT foot and LEFT hand lead),
// P = the parent holding pads, B = a second child. Blue footprints are the RIGHT foot, orange the LEFT foot.
// Step options: A / P / B: { x, z, face, pose }   prints: { A: { R: '2', L: '1' } } numbered footprints under the feet
// ghost: show where the feet were   knees: ['A'] rings on the knees   marks: [...]   cam   gait: lesson-wide walking legs (off by default)

const D2R = Math.PI / 180;
const kid = (label, extra = {}) => ({ label, shirt: '#c62828', vest: true, trim: '#ffffff', shorts: '#1c2b4a', belt: '#f2f2f2', hair: '#2b1d14', gloves: '#c62828', shoeAccent: '#c62828', ...extra });
const ACT = {
  A: kid('You'),
  B: kid('Friend', { shirt: '#1f4fb3', gloves: '#1f4fb3', shoeAccent: '#1f4fb3', skin: '#b9774e', hair: '#111', ponytail: true, belt: '#ffd23f', labelBg: 'rgba(31,79,179,.9)' }),
  P: { label: 'Parent', scale: 1.2, shirt: '#2f6f4f', shorts: '#33373d', hair: '#3a2a1c', skin: '#d99d6d', mitts: '#f2b01e', labelBg: 'rgba(47,111,79,.9)' },
};
const pick = (...ids) => Object.fromEntries(ids.map((i) => [i, ACT[i]]));
const bare = { gloves: null, trim: '#ffffff' };
const C = { out: '#ff5a36', good: '#1fa64a', blue: '#2b6cb0', gold: '#ffd23f', red: '#c62828' };

const K = (x, z, pose, face = 0) => ({ x, z, pose, face });
const PX = (z, pose = 'mittsHigh', x = 0) => ({ x, z, pose, face: 180 });
const lbl = (text, x, y, z, s = 0.42) => ({ t: 'label', text, x, y, z, s });
// rotate a point about a pivot by the same convention as the body (positive = turn toward the left)
const spin = (px, pz, x, z, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R), dx = x - px, dz = z - pz; return [px + dx * c + dz * s, pz - dx * s + dz * c]; };
const CAM = {
  side: { at: 'A', d: 4.4, az: 90, el: 7 },
  sideF: { at: 'A', d: 3.6, az: 90, el: 7 },
  front: { at: 'A', d: 3.8, az: 180, el: 9 },
  behind: { at: 'A', d: 4.6, az: 0, el: 14 },
  top: { at: 'A', d: 3.4, az: 0, el: 88 },
  q: { at: 'A', d: 4.2, az: 50, el: 12 },
  feet: { at: [0, 0.35, 0], d: 3.1, az: 60, el: 22 },
  wide: { at: [0, 0.7, -0.4], d: 6.5, az: 25, el: 20 },
  sideP: { at: [0, 0.95, -0.6], d: 5.8, az: 90, el: 6 },
  // front three-quarter views that look past the parent (who stands straight in front of the child) instead of through them
  frontQ: { at: 'A', d: 3.6, az: 125, el: 10 },
  hookQ: { at: 'A', d: 3.6, az: -120, el: 12 },   // front-left: the lead (left) hook arm
  pivotL: { at: 'A', d: 3.2, az: -105, el: 24 },  // low on the lead foot for the hook pivot
  hips: { at: 'A', d: 3.4, az: 120, el: 10 },     // hips and back foot turning for the cross
};

export const LESSONS = [
  // ------------------------------------------------------------------ GYM
  {
    id: 'gym', title: 'Meet the gym', cam: { at: [0, 0.7, -1], d: 12, az: 20, el: 24 },
    blurb: 'The ring, the heavy bags, the mat and the people: where you train and how to behave there.',
    actors: pick('A', 'P'), init: { A: K(0, 0, 'relaxed'), P: PX(-2.4, 'relaxed') },
    steps: [
      { cap: 'A boxing gym', txt: 'A gym has a mat for footwork, heavy bags for punching and sometimes a ring. At home, a clear floor and a bag or pad are enough.', dur: 0.8, hold: 2.6 },
      { cap: 'The ring', txt: 'A ring has four corners and three ropes. Children train and learn in it with a coach. In this plan we never fight: we practise skills.', dur: 1.0, hold: 2.8, cam: { at: [-4.8, 1.0, -7.6], d: 9, az: 30, el: 18 } },
      { cap: 'Heavy bags', txt: 'The bag hangs from a chain. Hit it with gloves on, and let a grown-up steady it for you.', dur: 1.0, hold: 2.6, cam: { at: [7.8, 1.0, 0], d: 7, az: 90, el: 12 } },
      { cap: 'Your coach holds the pads', txt: 'The parent wears focus mitts. You punch the mitts, never a person. Pads at chin height are your target.', dur: 0.9, hold: 2.8, cam: CAM.wide, A: K(0, 0, 'ready'), P: PX(-1.22, 'mittsHigh') },
      { cap: 'Respect the space', txt: 'Walk, do not run, on the mat. Stay an arm and a half apart unless you are doing a partner drill. Listen to the coach.', dur: 0.8, hold: 2.8, cam: { at: [0, 0.7, -0.4], d: 11, az: 0, el: 60 },
        marks: [{ t: 'disc', x: 0, z: 0, r: 0.9, c: C.gold, label: 'Your space', ly: 1.2 }, { t: 'disc', x: 0, z: -1.22, r: 0.5, c: C.blue, label: 'Partner', ly: 1.6 }] },
    ],
  },

  // ------------------------------------------------------------------ KIT
  {
    id: 'kit', title: 'Your kit', cam: { at: [0, 0.9, 0], d: 6.4, az: 180, el: 8 },
    blurb: 'Gloves, hand wraps, mouthguard, headgear for coached sessions, shoes and water.',
    actors: { A: { ...ACT.A, ...bare, label: 'Basic' }, B: { ...ACT.A, label: 'With gloves', gloves: '#c62828' }, P: { ...ACT.A, label: 'Coached session', headgear: '#c62828', gloves: '#1f4fb3' } },
    init: { A: K(-1.2, 0, 'relaxed', 0), B: K(0, 0, 'relaxed', 0), P: K(1.2, 0, 'relaxed', 0) },
    steps: [
      { cap: 'Start simple', txt: 'For shadow boxing you only need comfy clothes, flat shoes with grip, a water bottle and space.', dur: 0.8, hold: 2.6, cam: { at: [-1.2, 0.9, 0], d: 3.6, az: 180, el: 8 } },
      { cap: 'Gloves and hand wraps', txt: 'For bag and pad work, wear gloves that fit (a coach can size them, usually 6 to 10 oz for children) and hand wraps underneath to protect the wrists and knuckles.', dur: 0.8, hold: 3.2, cam: { at: [0, 0.9, 0], d: 3.6, az: 180, el: 8 } },
      { cap: 'Headgear in coached sessions', txt: 'Headgear belongs to club sessions with a qualified coach. At home we do no head contact, so you do not need it.', dur: 0.8, hold: 3.0, cam: { at: [1.2, 1.0, 0], d: 3.4, az: 180, el: 8 } },
      { cap: 'Also bring', txt: 'A mouthguard (fitted by a dentist or coach) for any contact work, a water bottle, a towel and a skipping rope. Remove jewellery and tie long hair back.', dur: 0.8, hold: 3.0, cam: { at: [0, 0.9, 0], d: 7.5, az: 180, el: 10 } },
    ],
  },

  // ------------------------------------------------------------------ FIST
  {
    id: 'fist', title: 'Make a fist', cam: CAM.front,
    blurb: 'How to close the hand, where the thumb goes and which knuckles hit.',
    actors: { A: { ...ACT.A, ...bare } }, init: { A: K(0, 0, 'attention') },
    steps: [
      { cap: 'Open hand', txt: 'Start with a flat, open hand. Fingers straight, thumb out.', dur: 0.8, hold: 2.2, A: { pose: 'handsOpenOut' }, cam: { at: [0, 1.12, -0.3], d: 1.5, az: 165, el: 8 } },
      { cap: 'Roll the fingers in', txt: 'Curl the fingers into the palm, starting with the little finger. Make a tight ball, like holding a small apple.', dur: 1.4, hold: 2.4, A: { pose: 'handsFist' }, cam: { at: [0, 1.12, -0.3], d: 1.5, az: 165, el: 8 } },
      { cap: 'Thumb OUTSIDE', hand: { title: 'Thumb across the front', note: 'Over the fingers, never under', on: 'rHand', az: 184, el: 8, d: 0.36, big: true }, txt: 'Fold the thumb across the front of the fingers. Never tuck the thumb inside the fist, because it can get hurt.', dur: 0.6, hold: 3.0, A: { pose: 'handsFist' }, cam: { at: [0, 1.12, -0.3], d: 1.2, az: 150, el: 14 } },
      { cap: '✗ Not like this: thumb inside', txt: 'A thumb tucked under the fingers can be badly hurt when the fist lands. Open the hand and fold it again.', bad: true, dur: 0.3, hold: 2.8, A: { pose: 'handsFist' }, hand: { title: 'Thumb trapped inside', on: 'rHand', az: 184, el: 8, d: 0.36, big: true, tuck: true, bad: true }, cam: { at: [0, 1.12, -0.3], d: 1.9, az: 150, el: 14 } },
      { hand: { title: 'These two knuckles hit', note: 'Wrist straight', on: 'rHand', az: 20, el: 42, big: true, d: 0.4, dots: [[-0.0268, 0.058, -0.001], [-0.0088, 0.0605, 0.001]] }, cap: 'Punch with the first two knuckles', txt: 'The flat front of the fist (the first two knuckles) makes contact. The back of your hand and wrist make one straight line.', dur: 0.9, hold: 3.0, A: { pose: 'fistsPunch' }, cam: { at: [0, 1.1, -0.35], d: 1.8, az: 60, el: 8 } },
      { cap: 'Loose, then tight', txt: 'Keep the hands relaxed. Squeeze the fist only at the moment of contact with a pad or bag, then relax again. Wear gloves or hand wraps for pad and bag work.', dur: 0.8, hold: 3.0, A: { pose: 'ready' }, cam: CAM.front },
    ],
  },

  // ------------------------------------------------------------------ STANCE
  {
    id: 'stance', title: 'The boxing stance', cam: CAM.q,
    blurb: 'Where to put each foot, how to turn the back foot and how much to bend the knees.',
    actors: pick('A'), init: { A: K(0, 0, 'attention') },
    steps: [
      { cap: 'Start: stand tall', txt: 'Face your target with your feet together. Blue shoe = RIGHT foot, orange shoe = LEFT foot. Orthodox stance (the usual one for right-handed children): the LEFT foot goes in front. Left-handed children copy it the other way round.', foot: [{ f: 'L', say: 'stays on this side', still: true }, { f: 'R', say: 'stays on this side', still: true }], dur: 0.8, hold: 2.8, A: { pose: 'attention' }, cam: CAM.feet, prints: { A: { R: 'R', L: 'L' } } },
      { cap: 'Step 1: feet shoulder-width apart', txt: 'Step 1: slide the LEFT foot, then the RIGHT foot out until they are as wide as your shoulders (about one and a half fists of space between them). Wider is too wobbly, narrower is too tippy.', foot: [{ f: 'L', n: 1, say: 'out to shoulder width' }, { f: 'R', say: 'out to match' }], dur: 2, hold: 3.0, A: { pose: 'shoulderWidth' }, cam: CAM.front, prints: { A: { R: '1', L: '1' } } },
      { cap: 'Step 2: left foot forward', txt: 'Step 2: step the LEFT foot forward one foot-length (the length of your own shoe). Keep the feet the same width apart: do not walk them onto a tightrope.', foot: { f: 'L', n: 2, say: 'forward, one shoe length' }, dur: 1.0, hold: 3.0, A: { pose: 'stanceStep' }, cam: CAM.feet, ghost: true, prints: { A: { L: '2' } } },
      { cap: 'Step 3: back foot out 45 degrees, heel up', txt: 'Step 3: turn the back (RIGHT) foot out about 45 degrees and lift the back heel off the floor. Your weight is on the balls of both feet. The front foot points almost straight at the target.', foot: { f: 'R', n: 3, say: 'toes out, heel up' }, dur: 1.0, hold: 3.2, A: { pose: 'stanceNoHands' }, cam: CAM.feet, ghost: true, prints: { A: { R: '3' } } },
      { cap: 'Step 4: bend the knees', txt: 'Step 4: bend both knees a little, like the start of a sit. The front knee stays over the toes. Weight about half on each foot, a little more on the front.', dur: 1.0, hold: 3.2, A: { pose: 'stanceNoHands' }, cam: CAM.side, knees: ['A'] },
      { cap: 'Step 5: hands up, chin down', txt: 'Step 5: raise your fists next to your cheeks, elbows down and in, chin tucked behind the front shoulder. This is your guard.', dur: 1.0, hold: 3.0, A: { pose: 'ready' }, cam: CAM.q },
      { cap: 'Top view: the footprints', txt: 'Seen from above: feet shoulder-width apart, LEFT foot in front, RIGHT foot one foot-length behind, back toes out about 45 degrees. Copy this diagram with chalk or tape on the floor.', foot: [{ f: 'L', say: 'in front', still: true }, { f: 'R', say: 'behind, heel up', still: true }], dur: 1.1, hold: 3.4, A: { pose: 'ready' }, cam: CAM.top, prints: { A: { R: 'back', L: 'front' } } },
      { cap: 'Mistakes to fix', txt: 'Too straight (knees locked, feet in a line, heels flat, hands low) makes you slow and easy to push over. Bend, widen, and lift the hands.', dur: 0.9, hold: 3.0, A: { pose: 'badStance' }, cam: CAM.side },
    ],
  },

  // ------------------------------------------------------------------ GUARD
  {
    id: 'guard', title: 'Guard and balance', cam: CAM.front,
    blurb: 'Where the hands, elbows, chin and eyes go, and how to check your balance.',
    actors: pick('A'), init: { A: K(0, 0, 'ready') },
    steps: [
      { cap: 'Fists by the cheeks', txt: 'Both fists sit near your cheekbones. The front (left) fist is a little further out than the back fist.', dur: 0.8, hold: 2.8, A: { pose: 'ready' }, cam: CAM.front },
      { cap: 'Elbows in', txt: 'Elbows stay close to your ribs, like you are holding a book under each arm. They protect your body.', dur: 0.8, hold: 2.8, A: { pose: 'ready' }, cam: CAM.q },
      { cap: 'Chin down, eyes up', txt: 'Tuck your chin towards your chest and look over your gloves at your partner. Shoulders relaxed, not up by your ears.', dur: 0.8, hold: 2.8, A: { pose: 'ready' }, cam: CAM.side },
      { cap: 'Balance check', txt: 'Gently rock forward and back: your weight should stay between your feet and you should not wobble. A parent can lightly press a shoulder to test it.', dur: 1.2, hold: 2.4, A: { pose: 'guardHigh' }, cam: CAM.q },
      { cap: 'High guard to cover up', txt: 'To cover up, bring both forearms together in front of your face and tuck the chin. Use it when a partner throws pad-work "hits" back in a slow drill.', dur: 0.9, hold: 3.0, A: { pose: 'highGuard' }, cam: CAM.front },
    ],
  },

  // ------------------------------------------------------------------ STEP-DRAG FORWARD / BACK
  {
    id: 'stepfb', title: 'Footwork: forward and back', cam: CAM.feet,
    blurb: 'The step-drag: move the foot that is closest to where you are going first, then slide the other one after it.',
    actors: pick('A'), init: { A: K(0, 0, 'ready') },
    steps: [
      { cap: 'Start in your stance', txt: 'Rule of footwork: the foot nearest to where you want to go moves FIRST. The other foot follows. Feet never cross and never come together.', dur: 0.8, hold: 2.8, A: { pose: 'ready' }, prints: { A: { R: 'back', L: 'front' } } },
      { cap: 'Forward 1: front foot steps', txt: 'Step 1: slide the LEFT (front) foot forward about one foot-length. Push off the back foot. Stay low: do not bounce.', foot: { f: 'L', n: 1, say: 'front, slides forward' }, dur: 0.9, hold: 2.6, A: { pose: 'stepFwdLead' }, ghost: true, prints: { A: { L: '1' } }, knees: ['A'] },
      { cap: 'Forward 2: back foot follows', txt: 'Step 2: slide the RIGHT (back) foot forward the same distance, so you are back in your stance. Same width, same knee bend.', foot: { f: 'R', n: 2, say: 'back foot follows' }, dur: 0.9, hold: 2.8, A: { z: -0.3, pose: 'ready' }, ghost: true, prints: { A: { R: '2' } } },
      { cap: 'Backward 1: back foot steps', txt: 'To move back, the RIGHT (back) foot goes first. Step 1: slide it back one foot-length.', foot: { f: 'R', n: 1, say: 'back foot goes first' }, dur: 0.9, hold: 2.6, A: { z: -0.3, pose: 'stepBackRear' }, ghost: true, prints: { A: { R: '1' } }, cam: CAM.side },
      { cap: 'Backward 2: front foot follows', txt: 'Step 2: slide the LEFT (front) foot back the same distance. You are home again. Keep the hands up the whole time.', foot: { f: 'L', n: 2, say: 'front foot follows' }, dur: 0.9, hold: 2.8, A: { z: 0, pose: 'ready' }, ghost: true, prints: { A: { L: '2' } }, cam: CAM.side },
      { cap: 'Top view: the path', txt: 'From above, the feet slide in two straight lines. Each step is short. If your feet end up wider, narrower or crossed, reset your stance.', dur: 1.0, hold: 3.0, A: { z: -0.3, pose: 'ready' }, cam: CAM.top, prints: { A: { R: 'R', L: 'L' } }, marks: [{ t: 'arrow', pts: [[-0.15, 0.17], [-0.15, -0.5]], c: C.out, w: 0.05 }, { t: 'arrow', pts: [[0.15, 0.17], [0.15, -0.5]], c: C.good, w: 0.05 }] },
    ],
  },

  // ------------------------------------------------------------------ STEP SIDE / CIRCLE
  {
    id: 'stepside', title: 'Footwork: side to side', cam: CAM.feet,
    blurb: 'Step left and right without crossing your feet, then circle round a partner.',
    actors: pick('A'), init: { A: K(0, 0, 'ready') },
    steps: [
      { cap: 'Same rule: nearest foot first', txt: 'To go LEFT, the left (front) foot moves first, then the right foot follows. Feet stay shoulder-width apart.', dur: 0.8, hold: 2.6, A: { pose: 'ready' }, cam: CAM.front, prints: { A: { R: 'back', L: 'front' } } },
      { cap: 'Left 1: front foot steps left', txt: 'Step 1: slide the LEFT foot out to the left about one foot-length. Keep it pointing the same way.', foot: { f: 'L', n: 1, say: 'out to the left' }, dur: 0.9, hold: 2.6, A: { pose: 'stepLeftLead' }, cam: CAM.front, ghost: true, prints: { A: { L: '1' } } },
      { cap: 'Left 2: back foot follows', txt: 'Step 2: slide the RIGHT foot left by the same amount. Check the width: still about a shoulder.', foot: { f: 'R', n: 2, say: 'follows, never crosses' }, dur: 0.9, hold: 2.8, A: { x: -0.3, pose: 'ready' }, cam: CAM.front, ghost: true, prints: { A: { R: '2' } } },
      { cap: 'Right 1: back foot steps right', txt: 'To go RIGHT, the RIGHT (back) foot goes first. Step 1: slide it out to the right.', foot: { f: 'R', n: 1, say: 'out to the right' }, dur: 0.9, hold: 2.6, A: { x: -0.3, pose: 'stepRightRear' }, cam: CAM.front, ghost: true, prints: { A: { R: '1' } } },
      { cap: 'Right 2: front foot follows', txt: 'Step 2: slide the LEFT foot after it. Never cross the feet: if you do, you could trip.', foot: { f: 'L', n: 2, say: 'follows, never crosses' }, dur: 0.9, hold: 2.8, A: { x: 0, pose: 'ready' }, cam: CAM.front, ghost: true, prints: { A: { L: '2' } } },
      { cap: 'Never cross your feet', txt: 'If your feet cross or touch, stop and reset your stance. Slow and tidy beats fast and sloppy.', dur: 0.8, hold: 2.8, A: { pose: 'ready' }, cam: CAM.top, prints: { A: { R: 'R', L: 'L' } }, marks: [{ t: 'label', text: 'Feet never cross', x: 0, y: 0.5, z: 0.9, s: 0.4 }] },
    ],
  },

  // ------------------------------------------------------------------ PIVOT
  (() => {
    const lf = [-0.15, -0.17];                       // the front ankle in the stance
    const [x1, z1] = spin(lf[0], lf[1], 0, 0, 60);   // pivot about the front foot
    return {
      id: 'pivot', title: 'The pivot', cam: CAM.top,
      blurb: 'Turn on the ball of the front foot so you can face your partner again without stepping away.',
      actors: pick('A', 'P'), init: { A: K(0, 0, 'ready'), P: PX(-1.4, 'mittsHigh') },
      steps: [
        { cap: 'Partner moves round', txt: 'Your partner steps to your side. You want to face them again without losing your stance.', dur: 0.8, hold: 2.4, P: { x: 1.0, z: -1.0, face: 150, pose: 'mittsHigh' }, A: { pose: 'ready' }, prints: { A: { R: 'back', L: 'front' } }, cam: { at: [0, 0.4, -0.4], d: 6, az: 0, el: 88 } },
        { cap: 'Pivot: front foot is the post', txt: 'Keep the ball of the LEFT (front) foot on the floor like a post. Turn the heel a little. This foot does not step.', foot: { f: 'L', say: 'the post, stays on the floor', still: true }, dur: 0.9, hold: 2.6, A: { pose: 'ready' }, prints: { A: { R: 'back', L: 'post' } }, cam: { at: [0, 0.4, -0.4], d: 6, az: 0, el: 88 } },
        { cap: 'Swing the back foot round', txt: 'The LEFT foot turns on the spot. Swing the RIGHT (back) foot round in a small arc, about a quarter turn. Your whole body turns with it, like a door on a hinge.', foot: [{ f: 'L', say: 'turns on the spot', still: true }, { f: 'R', n: 1, say: 'swings round' }], dur: 1.1, hold: 2.8, A: { x: x1, z: z1, face: 60, pose: 'ready' }, ghost: true, prints: { A: { R: 'arc' } }, cam: { at: [0, 0.4, -0.4], d: 6, az: 0, el: 88 }, marks: [{ t: 'arrow', pts: [[0.15, 0.0], [0.3, -0.4], [0.0, -0.75], [-0.4, -0.75]], c: C.out, w: 0.04, y: 0.04 }] },
        { cap: 'Face them again', txt: 'You are in the same stance, pointing at your partner. Hands never dropped. Try it in both directions.', dur: 0.8, hold: 2.8, A: { x: x1, z: z1, face: 60, pose: 'ready' }, cam: { at: 'A', d: 5, az: 0, el: 40 }, prints: { A: { R: 'R', L: 'L' } } },
        { cap: 'Circle: pivot and step', txt: 'Circling = a small step with the front foot, then a pivot. Keep a long arm\'s length from your partner and keep your guard up.', dur: 1.0, hold: 2.8, A: { x: x1, z: z1, face: 60, pose: 'ready' }, cam: CAM.wide },
      ],
    };
  })(),

  // ------------------------------------------------------------------ JAB
  {
    id: 'jab', title: 'The jab', cam: CAM.side,
    blurb: 'The straight punch with the front hand: fast, straight and back to the guard.',
    actors: pick('A', 'P'), init: { A: K(0, 0, 'ready'), P: PX(-1.22, 'mittsHigh') },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: 'A', d: 3.8, az: 95, el: 7 }, trace: 'lHand', pathFrom: 1, pathTo: 2, steps: [
      { of: 'init', dur: 0.4, hold: 0.3, say: 'Guard up' },
      { of: 1, dur: 0.16, hold: 0, say: 'Push and turn' },
      { of: 2, dur: 0.13, hold: 0.06, say: 'Turn the fist over' },
      { of: 3, dur: 0.25, hold: 0.6, say: 'Snap it back' },
    ] },
    steps: [
      { cap: 'Start in guard', txt: 'The jab is the front (left) hand. It is your quick, light "hello" punch: fast out and fast back.', dur: 0.8, hold: 2.4, A: { pose: 'ready' }, prints: { A: { R: 'back', L: 'front' } } },
      { cap: 'Push and turn', txt: 'Push gently off the back foot and turn the front shoulder forward. The fist starts to move straight toward the target.', dur: 0.7, hold: 1.6, A: { pose: 'jabHalf' } },
      { cap: 'Extend, turn the fist over', txt: 'Arm straight (not locked), fist turning palm down at the end. Rear hand stays at the chin. Chin tucked behind the front shoulder. Feet do not move.', dur: 0.5, hold: 2.6, A: { pose: 'jabOut' }, P: PX(-1.22, 'mittsHigh'), cam: CAM.side, marks: [{ t: 'arrow', pts: [[0, -0.1, 1.38], [0, -0.7, 1.38]], c: C.out, w: 0.06, label: 'Straight line', ly: 0.2 }] },
      { cap: 'Snap it back', txt: 'Bring the fist back along the same line to your cheek, as quickly as it went out. Coaches say: "out fast, back faster".', dur: 0.5, hold: 2.2, A: { pose: 'ready' } },
      { cap: 'Pad work: touch, not hit hard', txt: 'The parent holds a mitt at chin height. Light touches only, at about 30 to 50 percent power. Parent: keep your face out of the line of the punch and your wrist firm.', dur: 0.8, hold: 3.0, A: { pose: 'jabOut' }, cam: CAM.sideP },
      { cap: 'Top view', txt: 'From above the fist travels straight to the mitt. The feet stay on their footprints.', dur: 0.8, hold: 2.6, A: { pose: 'jabOut' }, cam: { at: [0, 0, -0.5], d: 4.2, az: 0, el: 88 }, prints: { A: { R: 'R', L: 'L' } } },
    ],
  },

  // ------------------------------------------------------------------ CROSS
  {
    id: 'cross', title: 'The cross', cam: CAM.side,
    blurb: 'The straight punch with the back hand: it starts from the ground, so the foot and hip turn too.',
    actors: pick('A', 'P'), init: { A: K(0, 0, 'ready'), P: PX(-1.22, 'mittsHigh') },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: 'A', d: 3.8, az: 95, el: 7 }, trace: 'rHand', pathFrom: 2, pathTo: 3, steps: [
      { of: 'init', dur: 0.4, hold: 0.3, say: 'Guard up' },
      { of: 1, dur: 0.25, hold: 0, say: 'Sit into the back leg' },
      { of: 2, dur: 0.18, hold: 0, say: 'Foot, hip, shoulder' },
      { of: 3, dur: 0.14, hold: 0.08, say: 'Punch straight' },
      { of: 4, dur: 0.32, hold: 0.6, say: 'Back to guard' },
    ] },
    steps: [
      { cap: 'Start in guard', txt: 'The cross is thrown with the back (right) hand. It is slower than the jab but strongest, because the whole body turns.', dur: 0.8, hold: 2.4, A: { pose: 'ready' }, prints: { A: { R: 'back', L: 'front' } } },
      { cap: 'Load: sit into the back leg', txt: 'Bend the back knee a touch and turn the chest slightly toward the right. Rear fist stays at the chin.', dur: 0.6, hold: 1.6, A: { pose: 'crossLoad' } },
      { cap: 'Turn the foot, hip, shoulder', txt: 'Push off the ball of the back (RIGHT) foot: the heel spins out and the knee turns in toward the front. Then hips, then shoulder, then the fist, in that order.', foot: { f: 'R', say: 'heel spins out', still: true }, dur: 0.8, hold: 1.8, A: { pose: 'crossHalf' }, cam: CAM.hips, prints: { A: { R: 'pivot', L: 'front' } } },
      { cap: 'Extend and land flat', txt: 'The fist travels straight, over the front arm, palm down at the end. The front hand stays up to protect the chin. Do not lean too far.', dur: 0.5, hold: 2.6, A: { pose: 'crossOut' }, cam: CAM.side },
      { cap: 'Return to guard', txt: 'Bring the fist back to your chin, turn the hips back and settle into your stance with the heel of the back foot lifted.', dur: 0.6, hold: 2.2, A: { pose: 'ready' } },
      { cap: 'Jab then cross: "one-two"', txt: 'Put them together: jab (1), cross (2), then back to guard. Say "one, two" out loud. Slow and neat first.', dur: 0.8, hold: 3.0, A: { pose: 'crossOut' }, cam: CAM.sideP },
    ],
  },

  // ------------------------------------------------------------------ HOOK
  {
    id: 'hook', title: 'The hook', cam: CAM.hookQ,
    blurb: 'A curved punch with the front hand to a side pad. Always aimed at pads or a bag, never at a head.',
    actors: pick('A', 'P'), init: { A: K(0, 0, 'ready'), P: PX(-1.12, 'mittsSide') },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: 'A', d: 3.6, az: -110, el: 14 }, trace: 'lHand', pathFrom: 2, pathTo: 2, steps: [
      { of: 'init', dur: 0.4, hold: 0.3, say: 'Guard up' },
      { of: 1, dur: 0.3, hold: 0, say: 'Elbow up and out' },
      { of: 2, dur: 0.2, hold: 0.1, say: 'Turn on the front foot' },
      { of: 4, dur: 0.35, hold: 0.6, say: 'Back to guard' },
    ] },
    steps: [
      { cap: 'The hook is a curve', txt: 'The front hand comes in a short arc, like closing a door. We aim only at a side pad held by the parent, never at a person.', dur: 0.8, hold: 2.6, A: { pose: 'ready' }, cam: CAM.hookQ },
      { cap: 'Load: elbow up and out', txt: 'Lift the elbow to about shoulder height, fist level with the elbow, forearm across. Turn the chest slightly to your right to load.', dur: 0.7, hold: 2.4, A: { pose: 'hookLoad' }, cam: CAM.hookQ },
      { cap: 'Pivot on the front foot', txt: 'Turn on the ball of the LEFT foot (the heel swings out) and turn the hips and shoulders to the left. The elbow stays bent, about 90 degrees.', foot: { f: 'L', say: 'turns, heel swings out', still: true }, dur: 0.8, hold: 2.8, A: { pose: 'hookOut' }, cam: CAM.pivotL, prints: { A: { R: 'R', L: 'pivot' } } },
      { cap: 'Hit the side of the pad', txt: 'The fist meets the pad palm-down, level with the elbow. The back hand guards the chin.', dur: 0.5, hold: 2.6, A: { pose: 'hookOut' }, cam: CAM.hookQ },
      { cap: 'Back to guard', txt: 'Turn back, bring the hand home to your cheek. Do not swing the arm wide or let the elbow drop.', dur: 0.6, hold: 2.2, A: { pose: 'ready' }, cam: CAM.hookQ },
    ],
  },

  // ------------------------------------------------------------------ UPPERCUT
  {
    id: 'uppercut', title: 'The uppercut', cam: CAM.side,
    blurb: 'An upward punch with the back hand to a low pad held by the parent.',
    actors: pick('A', 'P'), init: { A: K(0, 0, 'ready'), P: PX(-1.12, 'mittsLow') },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: 'A', d: 3.8, az: 95, el: 7 }, trace: 'rHand', pathFrom: 2, pathTo: 2, steps: [
      { of: 'init', dur: 0.4, hold: 0.3, say: 'Guard up' },
      { of: 1, dur: 0.3, hold: 0, say: 'Dip' },
      { of: 2, dur: 0.2, hold: 0.1, say: 'Drive up from the legs' },
      { of: 3, dur: 0.35, hold: 0.6, say: 'Back to guard' },
    ] },
    steps: [
      { cap: 'Upward, to a low mitt', txt: 'The parent holds a mitt low, palm facing up toward your fist. Uppercuts travel up the middle, to the pad, not to a head.', dur: 0.8, hold: 2.6, A: { pose: 'ready' }, cam: CAM.side },
      { cap: 'Dip', txt: 'Bend the knees and drop the back shoulder a little. The fist drops slightly, palm facing you.', dur: 0.7, hold: 2.2, A: { pose: 'uppercutLoad' }, knees: ['A'] },
      { cap: 'Drive up', txt: 'Straighten the legs, turn the hip and lift the fist up the middle, palm facing your face, elbow close to your body.', dur: 0.5, hold: 2.8, A: { pose: 'uppercutOut' } },
      { cap: 'Reset', txt: 'Bring the fist back to the chin and settle into your stance. Short and compact: no big windup.', dur: 0.6, hold: 2.2, A: { pose: 'ready' } },
    ],
  },

  // ------------------------------------------------------------------ SLIP
  {
    id: 'slip', title: 'Defence: slip', cam: CAM.frontQ,
    blurb: 'Move your head off the line by bending the knees and tilting the body (practised with a slow, pretend punch).',
    actors: pick('A', 'P'), init: { A: K(0, 0, 'ready'), P: PX(-1.22, 'mittsHigh') },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: 'A', d: 3.6, az: 125, el: 10 }, steps: [
      { of: 'init', dur: 0.4, hold: 0.3, say: 'Guard up' },
      { of: 1, dur: 0.28, hold: 0.15, say: 'Slip right' },
      { of: 2, dur: 0.28, hold: 0.15, say: 'Middle' },
      { of: 3, dur: 0.28, hold: 0.15, say: 'Slip left' },
      { of: 2, dur: 0.28, hold: 0.5, say: 'Middle' },
    ] },
    steps: [
      { cap: 'A pretend punch comes', txt: 'The parent slowly pushes a hand or mitt past your shoulder. It must stop well short of your face: no contact.', dur: 0.8, hold: 2.4, A: { pose: 'ready' }, cam: CAM.frontQ },
      { cap: 'Slip to the right', txt: 'Bend the knees, turn the shoulders and move the head a hand-width to the side of the line. Keep your eyes on your partner and your hands up.', dur: 0.7, hold: 2.8, A: { pose: 'slipRight' }, cam: CAM.frontQ, knees: ['A'] },
      { cap: 'Back to the middle', txt: 'Straighten the legs and come back to your stance. The movement comes from the knees, not from folding the back.', dur: 0.7, hold: 2.2, A: { pose: 'ready' }, cam: CAM.frontQ },
      { cap: 'Slip the other side', txt: 'Now slip to the left side of the line, the same way. Both ways, slowly, with a light touch from the parent only on the glove.', dur: 0.7, hold: 2.8, A: { pose: 'slipLeft' }, cam: CAM.frontQ },
    ],
  },

  // ------------------------------------------------------------------ BOB AND WEAVE
  {
    id: 'bob', title: 'Defence: bob and weave', cam: CAM.side,
    blurb: 'Duck under a rope or an outstretched arm and come up on the other side.',
    actors: pick('A'), init: { A: K(0, 0, 'ready') },
    props: [{ t: 'rope', x0: -0.9, z0: -0.7, x1: 0.9, z1: -0.7, y: 1.05, c: '#ffd23f', label: 'Rope at shoulder height' }],
    steps: [
      { cap: 'A rope at shoulder height', txt: 'Tie a rope (or hold a pool noodle) between two chairs at about your shoulder height. Duck under it without touching.', dur: 0.8, hold: 2.6, A: { pose: 'ready' } },
      { cap: 'Bob: bend the knees', txt: 'Bend the knees to go DOWN. Keep the back fairly straight and the hands up. Do not just bend at the waist.', dur: 0.8, hold: 2.6, A: { pose: 'bobDown' }, knees: ['A'] },
      { cap: 'Weave to the left', txt: 'Move across under the rope with small side steps (nearest foot first), still low.', dur: 0.9, hold: 2.8, A: { pose: 'weaveLeft' }, cam: CAM.front },
      { cap: 'Come up', txt: 'Straighten the legs on the other side and come back to your stance. Count 1-2-3 down, across, up.', dur: 0.9, hold: 2.6, A: { pose: 'ready' }, cam: CAM.front },
    ],
  },

  // ------------------------------------------------------------------ PARRY & BLOCK
  {
    id: 'parry', title: 'Defence: parry and block', cam: CAM.q,
    blurb: 'Tap a pretend jab away with the glove, or cover up with the forearms.',
    actors: pick('A', 'P'), init: { A: K(0, 0, 'ready'), P: PX(-1.22, 'mittsHigh') },
    steps: [
      { cap: 'Parry: a small tap', txt: 'When a slow pretend jab comes (stopping short), tap it to the side with the open front hand. A small, quick movement.', dur: 0.8, hold: 2.8, A: { pose: 'parry' } },
      { cap: 'Then home again', txt: 'Bring the hand back to guard at once. You may counter with a jab on the pad after a parry.', dur: 0.7, hold: 2.2, A: { pose: 'ready' } },
      { cap: 'Block: cover up', txt: 'Forearms together in front of the face, elbows tight to the ribs, chin down. This works for high or body shots.', dur: 0.8, hold: 2.8, A: { pose: 'highGuard' }, cam: CAM.frontQ },
      { cap: 'Body block', txt: 'For a pretend body shot, bring the elbows in to cover the ribs and bend the knees a little. Parent: practise with slow, light taps on the gloves only.', dur: 0.8, hold: 2.8, A: { pose: 'blockBody' }, cam: CAM.q },
    ],
  },

  // ------------------------------------------------------------------ COMBOS
  {
    id: 'combo', title: 'Combinations: 1-2 and 1-2-3', cam: CAM.sideP,
    blurb: 'Link punches with footwork: jab, cross, then hook or step away.',
    actors: pick('A', 'P'), init: { A: K(0, 0, 'ready'), P: PX(-1.22, 'mittsHigh') },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0, 0.95, -0.4], d: 4.8, az: 80, el: 8 }, steps: [
      { of: 'init', dur: 0.4, hold: 0.3, say: 'Guard up' },
      { of: 1, dur: 0.24, hold: 0.06, say: '1: jab' },
      { of: 2, dur: 0.28, hold: 0.06, say: '2: cross' },
      { of: 3, dur: 0.34, hold: 0.08, say: '3: hook' },
      { of: 4, dur: 0.5, hold: 0.6, say: 'Step away' },
    ] },
    steps: [
      { cap: 'Numbers are punches', txt: '1 = jab, 2 = cross, 3 = lead hook, 4 = back hand to the body or uppercut. A coach calls the numbers; you throw them.', dur: 0.8, hold: 2.8, A: { pose: 'ready' } },
      { cap: '"1": jab', txt: 'Straight and light, back to guard.', dur: 0.5, hold: 1.8, A: { pose: 'jabOut' } },
      { cap: '"2": cross', txt: 'Turn the back foot, hip and shoulder. Fist to the pad. Front hand up.', dur: 0.6, hold: 1.8, A: { pose: 'crossOut' }, cam: CAM.side },
      { cap: '"3": hook', txt: 'Reset the guard, then pivot on the front foot and hook the side pad.', dur: 0.7, hold: 1.8, A: { pose: 'hookOut' }, P: PX(-1.12, 'mittsSide'), cam: CAM.q },
      { cap: 'Step away', txt: 'Finish by stepping back (back foot first, then front) with your hands up. Never stand and admire your punches.', dur: 0.9, hold: 2.4, A: { z: 0.3, pose: 'ready' }, P: PX(-1.2, 'mittsHigh'), cam: CAM.sideP, prints: { A: { R: 'R', L: 'L' } } },
    ],
  },

  // ------------------------------------------------------------------ MITTS
  {
    id: 'mitts', title: 'Pad work: parent as coach', cam: CAM.wide,
    blurb: 'How a parent holds the focus mitts, where to stand and how to keep it safe.',
    actors: pick('A', 'P'), init: { A: K(0, 0, 'ready'), P: PX(-1.22, 'mittsHigh') },
    steps: [
      { cap: 'Parent stance', txt: 'Stand with one foot slightly in front, knees soft, elbows in. The pads are in front of your shoulders, not in front of your face.', dur: 0.8, hold: 3.0, A: { pose: 'ready' }, cam: CAM.wide },
      { cap: 'Pads at chin height', txt: 'Hold both mitts about at the child\'s chin height, with the faces toward the child and a firm (not stiff) wrist. Keep your face behind the pads.', dur: 0.8, hold: 3.0, A: { pose: 'ready' }, P: PX(-1.22, 'mittsHigh'), cam: { at: [0, 1.0, -0.6], d: 4, az: 120, el: 8 } },
      { cap: 'Call one punch at a time', txt: 'Say "one" for a jab, "two" for a cross. Start slowly. The child hits with light power and returns to guard each time.', dur: 0.8, hold: 3.0, A: { pose: 'jabOut' }, cam: CAM.sideP },
      { cap: 'Side pad for the hook', txt: 'Turn one pad to face sideways. The child hooks into the side of the pad. Keep your elbow tucked and your wrist strong.', dur: 0.8, hold: 3.0, A: { pose: 'hookOut' }, P: PX(-1.12, 'mittsSide'), cam: CAM.q },
      { cap: 'Low pad for the uppercut', txt: 'Lower the pad, face up toward the child\'s fist, and keep your head well back and off to the side.', dur: 0.8, hold: 3.0, A: { pose: 'uppercutOut' }, P: PX(-1.12, 'mittsLow'), cam: CAM.sideP },
      { cap: 'Safety rules for the parent', txt: 'Never move a pad toward the child\'s face. Pads stay below the child\'s eye level. Stop if the child is tired, upset or too fast. Keep the power light.', dur: 0.9, hold: 3.2, A: { pose: 'ready' }, P: PX(-1.22, 'mittsHigh'), cam: CAM.wide },
    ],
  },

  // ------------------------------------------------------------------ BAG
  {
    id: 'bag', title: 'Heavy bag work', cam: CAM.sideP,
    blurb: 'Where to stand, how hard to hit and how a parent steadies the bag.',
    actors: pick('A', 'P'), init: { A: K(0, 0, 'ready'), P: { x: 0.0, z: -1.6, face: 180, pose: 'holdBag' } },
    props: [{ t: 'bag', x: 0, y: 0.9, z: -1.0, h: 1.1, c: '#b3261e' }],
    steps: [
      { cap: 'Arm\'s length from the bag', txt: 'Stand so that your stretched jab just reaches the bag. Too close cramps the punches, too far makes you lunge.', dur: 0.8, hold: 2.8, A: { pose: 'ready' } },
      { cap: 'Parent steadies the bag', txt: 'The parent stands behind the bag with a foot on each side and leans against it with both hands, so it does not swing back at the child.', dur: 0.8, hold: 3.0, A: { pose: 'ready' }, cam: { at: [0, 0.9, -1.2], d: 5, az: 70, el: 14 } },
      { cap: 'Jab, jab, cross', txt: 'Use gloves and wraps. Start with light "touch" power, then medium. Always return the hands to guard.', dur: 0.8, hold: 2.8, A: { pose: 'jabOut' }, cam: CAM.sideP },
      { cap: 'Stop if it hurts', txt: 'If your wrists, hands or shoulders hurt, stop. Rounds are short for children: 1 minute work, 1 minute rest.', dur: 0.8, hold: 3.0, A: { pose: 'crossOut' }, cam: CAM.sideP },
    ],
  },

  // ------------------------------------------------------------------ ROPE
  {
    id: 'rope', title: 'Skipping rope', cam: CAM.side, gait: false,
    blurb: 'Light hops on the balls of the feet, elbows in, wrists turning the rope.',
    actors: { A: { ...ACT.A, ...bare, rope: '#ffd23f', shirt: '#c62828', vest: true } }, init: { A: K(0, 0, 'ropeReady') },
    steps: [
      { cap: 'Choose the length', txt: 'Stand on the middle of the rope: the handles should reach your armpits. Too long and it drags, too short and you trip.', dur: 0.8, hold: 2.8, A: { pose: 'ropeReady' } },
      { cap: 'Elbows in, wrists out', txt: 'Hold the handles by your hips, elbows close to your ribs. The rope turns from the wrists, not big arm circles.', dur: 0.8, hold: 2.6, A: { pose: 'ropeReady' }, cam: CAM.front },
      { cap: 'Small hops, balls of the feet', txt: 'Hop just a finger-width off the floor, as the rope passes under. Land on the balls of both feet with soft knees. Only the wrists turn the rope.', move: 'ropeHops' },
      { cap: 'Quiet feet', txt: 'Land quietly. If you hear loud thumps, hop lower. Start with 20 hops, then rest.', dur: 0.5, hold: 2.0, A: { pose: 'ropeReady' }, cam: CAM.side },
    ],
  },

  // ------------------------------------------------------------------ WARM-UP
  {
    id: 'warmup', title: 'Warm-up moves', cam: CAM.front, gait: false,
    blurb: 'Each move at real speed, then slowly, then together with a counter. Before every session.',
    actors: { A: { ...ACT.A, ...bare } }, init: { A: K(0, 0, 'stand') },
    // `move` names a repeating move in moves.js. Tap "Keep repeating" on the picture to stay on one move.
    steps: [
      { cap: 'Light jogging', txt: 'Jog gently around the room for 1 minute. Soft feet, relaxed arms.', move: 'jog' },
      { cap: 'High knees', txt: 'Lift the knees to hip height, quick and light, on the balls of the feet.', move: 'highKnees' },
      { cap: 'Jumping jacks', txt: 'Jump the feet wide and the hands up, then back. Land softly.', move: 'jacks' },
      { cap: 'Arm circles', txt: 'Big slow circles forward and back to warm the shoulders.', move: 'armCircles' },
      { cap: 'Torso twists', txt: 'Turn the upper body from side to side with the arms out, keeping the hips facing front.', move: 'twists' },
      { cap: 'Lunges', txt: 'Step into a lunge, front knee over the ankle, back knee near the floor, upright body. 5 each side.', move: 'lunges' },
      { cap: 'Shadow boxing, slowly', txt: 'Finish with 1 minute of slow, light shadow boxing: jab, hands home, cross, hands home. Breathe out on each punch.', move: 'shadowBox' },
      { cap: 'Cool-down: shoulder', txt: 'After the session: one arm straight across your chest, hug it in with the other. 15 seconds each side.', move: 'shoulder' },
      { cap: 'Cool-down: calf', txt: 'After the session: one foot far behind, heel flat on the floor, front knee bent. 15 seconds each leg.', move: 'calf' },
    ],
  },

  // ------------------------------------------------------------------ RING & RULES
  {
    id: 'ring', title: 'Ring manners and rules', cam: CAM.wide,
    blurb: 'Glove touch, listening to the coach, rounds and the main rules of amateur boxing for children (check your club).',
    actors: pick('A', 'B'), init: { A: K(-0.65, 0, 'ready', -90), B: K(0.65, 0, 'ready', 90) },
    steps: [
      { cap: 'Rounds and rests', txt: 'Boxing is done in short rounds with rests. Children\'s rounds in clubs are short (often 1 to 2 minutes). In this plan we use timed drills.', dur: 0.8, hold: 3.0, A: { pose: 'guardHigh', x: -0.8, z: 0, face: -90 }, B: { pose: 'guardHigh', x: 0.8, z: 0, face: 90 } },
      { cap: 'Touch gloves', txt: 'Boxers touch gloves to say hello at the start and thank you at the end. Look at your partner and smile.', dur: 0.9, hold: 3.0, A: { pose: 'gloveTouch', x: -0.55, z: 0, face: -90 }, B: { pose: 'gloveTouch', x: 0.55, z: 0, face: 90 } },
      { cap: 'Rules (check your club)', txt: 'Rules differ between federations and clubs, and children\'s formats are different again. Usually: hit only the front and sides of the head and body above the belt (no head contact in this plan), no hitting after the bell, listen to the referee.', dur: 0.9, hold: 3.6, A: { pose: 'ready', x: -0.9, z: 0, face: -90 }, B: { pose: 'ready', x: 0.9, z: 0, face: 90 } },
      { cap: 'No sparring in this plan', txt: 'This plan has no sparring between children and no head contact. If your child wants to compete, find a qualified club and coach.', dur: 0.8, hold: 3.2, A: { pose: 'bow', x: -0.9, z: 0, face: -90 }, B: { pose: 'bow', x: 0.9, z: 0, face: 90 } },
    ],
  },

  // ------------------------------------------------------------------ SPACE
  {
    id: 'space', title: 'Small-space set-up', venue: 'room', cam: { at: [0, 0.6, 0], d: 6.5, az: 20, el: 30 },
    blurb: 'A living room, balcony or society hall: how to clear a safe training square.',
    actors: pick('A', 'P'), init: { A: K(0, 0.5, 'ready'), P: PX(-0.7, 'mittsHigh') },
    steps: [
      { cap: 'Clear a 2 m x 2 m square', txt: 'Move chairs and tables. Use a yoga mat or a non-slip rug. Check the ceiling fan, lights, sharp corners and glass.', dur: 0.8, hold: 3.0, cam: { at: [0, 0.4, 0], d: 6, az: 0, el: 70 }, marks: [{ t: 'zone', x0: -1.1, z0: -1.1, x1: 1.1, z1: 1.1, c: C.good, o: 0.25, label: '2 m x 2 m', ls: 0.4 }] },
      { cap: 'Shoes or socks?', txt: 'Wear flat shoes with grip. Bare feet or socks on a smooth floor can slip.', dur: 0.8, hold: 2.6, A: { pose: 'ready' } },
      { cap: 'Shadow boxing and footwork fit', txt: 'In a small space do shadow boxing, footwork squares and rope-free skipping. Do not throw hard punches near furniture.', dur: 0.9, hold: 3.0, A: { pose: 'jabOut' }, cam: { at: [0, 0.7, 0], d: 5, az: 40, el: 25 } },
      { cap: 'Pad work needs a bit more room', txt: 'Two people with pads need about 3 m x 2 m, and a wall behind the parent is fine. Keep the pads away from the child\'s face and stay clear of furniture.', dur: 0.9, hold: 3.0, A: { pose: 'jabOut' }, P: PX(-0.75, 'mittsHigh'), cam: { at: [0, 0.8, -0.2], d: 4.2, az: 60, el: 14 } },
    ],
  },
];

export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
