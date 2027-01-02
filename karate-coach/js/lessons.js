// 3D lessons. Each lesson is a short animation made of steps. Floor coordinates (metres): x across (the child's right is +x),
// z along the room; the child usually faces -z (face 0). A = you (the child, right-handed), P = the parent or coach, B = a partner.
// Every foot placement is exact: st() puts the root where it must be so that a named foot lands on a world spot, and the
// 'feet' / 'knee' marks are read from the pose itself, so the blue (right) and orange (left) footprints always match the body.
import { pick, st, wf, lift, cam, feetM, kneeM, lab, gap, C, BX, Z0 } from './lessonkit.js';
import { MORE } from './lessons2.js';

const zL = st('zenkL', 0, 'R', BX, Z0);
// Look-at points for the close technique views, so the child stays large in frame with whole limbs visible.
// Camera rule: stances and hips from the side or front three-quarter at hip height, punches from the side so the arm
// extension shows, kicks from the side (the side kick from behind, as it goes out to the right), blocks from the front.
const RC = [0, 0.8, 4.2];       // bow and ready
const ZS = [0, 0.7, 4.3];       // front stance, hip height
const ZC = [0, 0.75, 4.2];      // punches from a front stance
const ZB = [0, 0.8, 4.2];       // blocks, seen from the front
const KC = [0, 0.65, 4.2];      // horse stance
const KC2 = [0, 0.7, 4.35];     // back stance
const KK = [0, 0.75, 4.2];      // front and roundhouse kicks, seen from the side
const YK = [0.3, 0.75, 4.45];   // side kick: the foot goes out to the right (+x)

const SET1 = [
  {
    id: 'dojo', title: 'The dojo and its manners', gait: false, cam: { at: [0, 0.9, 2], d: 13, az: 25, el: 28 },
    blurb: 'Bow at the door, line up, face the front, and show respect to the teacher and your partner.',
    actors: pick('A', 'P'),
    init: { A: { x: 0, z: 9, face: 0, pose: 'musubi' }, P: { x: 0, z: -3.2, face: 0, pose: 'musubi' } },
    steps: [
      { cap: 'Bow at the door', txt: 'Stop at the edge of the mat. Heels together, a small bow from the waist. It says "I am ready to learn".', dur: 0.9, hold: 2.6,
        A: { x: 0, z: 7.6, face: 0, pose: 'rei' }, cam: cam(100, 5, 12, [0, 0.8, 7.6]), marks: [lab('Bow at the mat edge', 0, 1.7, 7.0)] },
      { cap: 'Walk in and line up', txt: 'Walk (do not run) to your place. Newer students stand towards the back or the side. Stand in "ready" with your feet together.', dur: 2.2, hold: 2.2,
        A: { x: 0, z: 3.6, face: 0, pose: 'musubi' }, cam: { at: [0, 0.9, 3], d: 11, az: 25, el: 25 } },
      { cap: 'Face the front', txt: 'The teacher stands at the front. Everyone faces the front and waits quietly, eyes up, hands by the sides.', dur: 0.8, hold: 2.4,
        A: { pose: 'heisoku' }, marks: [lab('Eyes on the teacher', 0, 1.7, 3.6)], cam: { at: [0, 0.9, 1], d: 11, az: 25, el: 25 } },
      { cap: 'Bow to the teacher', txt: 'When the teacher says "rei" (bow), bow together. Many clubs say "oss" or "onegaishimasu". Check what your club says.', dur: 0.9, hold: 2.6,
        A: { pose: 'rei' }, P: { pose: 'rei' }, cam: { at: [0, 0.9, 0.2], d: 12, az: 20, el: 22 } },
      { cap: 'Bow to your partner', txt: 'Before any partner drill, face each other and bow. Say thank you after. This is how we keep practice safe and kind.', dur: 0.9, hold: 2.6,
        A: { pose: 'musubi' }, P: { pose: 'musubi' }, cam: { at: [0, 0.9, 0.2], d: 11, az: 35, el: 22 } },
    ],
  },
  {
    id: 'rei', title: 'Bow, ready and start', gait: false, cam: cam(160, 3.4, 10, RC),
    blurb: 'Standing bow (rei), the ready stance (hachiji, yoi) and how to bow safely.',
    actors: pick('A'),
    init: { A: st('musubi', 0, 'R', 0.04, 4.2) },
    steps: [
      { cap: 'Attention: musubi-dachi', txt: 'Heels touch, toes point out in a "V" (about 45 degrees each). Stand tall. Hands rest at your sides.', dur: 0.7, hold: 2.6,
        A: st('musubi', 0, 'R', 0.04, 4.2), marks: [feetM('R', 'L')], cam: cam(160, 3.4, 14, RC) },
      { cap: 'Bow: rei', txt: 'Bend forward about 30 degrees from the waist. Back straight, eyes look at the floor in front. Hold for one breath, then come up.', dur: 0.9, hold: 2.6,
        A: st('rei', 0, 'R', 0.04, 4.2), cam: cam(90, 3.4, 6, RC) },
      { cap: 'Back to attention', txt: 'Stand up slowly. Do not look away from your partner or teacher while you rise.', dur: 0.8, hold: 1.8,
        A: st('musubi', 0, 'R', 0.04, 4.2), cam: cam(120, 3.4, 8, RC) },
      { cap: 'Step into ready: hachiji-dachi', txt: 'Step 1: slide the LEFT foot out to the side until your feet are a shoulder-width apart. Step 2: RIGHT foot out the same distance. Toes point slightly out.', foot: [{ f: 'L', n: 1, say: 'out to the side' }, { f: 'R', n: 2, say: 'out the same distance' }], dur: 2, hold: 2.8,
        A: st('hachiji', 0, 'R', 0.15, 4.2), marks: [feetM(2, 1)], cam: cam(175, 3.4, 16, RC) },
      { cap: 'Ready: yoi', txt: 'Make two fists (thumb over the fingers) and bring them in front of your belt. Knees soft, eyes forward. Say "oss" and begin.', dur: 0.9, hold: 2.6,
        A: st('yoi', 0, 'R', 0.15, 4.2), cam: cam(150, 3.2, 8, RC) },
    ],
  },
  {
    id: 'fist', title: 'Making a fist (seiken)', gait: false, cam: { at: [0.19, 1.07, 3.64], d: 0.5, az: 235, el: 22 },   // close on the right hand, from the front-left: the fingers roll in and the thumb folds across
    blurb: 'Roll the fingers in, thumb outside, wrist straight, hit with the first two knuckles.',
    actors: pick('A'),
    init: { A: { x: 0, z: 4.2, face: 0, pose: ['yoi', { ru: [0.3, -0.3, -0.9], rf: [-0.2, 0.2, -0.97], rc: 0, rhr: -20, lc: 0.4 }] } },
    steps: [
      { cap: 'Open hand', txt: 'Start with a flat open hand, fingers together, thumb out.', dur: 0.6, hold: 2.2,
        A: { pose: ['yoi', { ru: [0.3, -0.3, -0.9], rf: [-0.2, 0.2, -0.97], rc: 0, rhr: -20, lc: 0.4 }] } },
      { cap: 'Roll the fingers in', txt: 'Curl the fingers in slowly, tips first, until the finger tips touch the pad at the base of the palm.', dur: 1.0, hold: 2.4,
        A: { pose: ['yoi', { ru: [0.3, -0.3, -0.9], rf: [-0.2, 0.2, -0.97], rc: 0.8, rhr: -20, lc: 0.4 }] } },
      { cap: 'Thumb outside', txt: 'Fold the thumb across the outside of the first two fingers. Never tuck the thumb inside: it can get hurt.', dur: 0.8, hold: 2.6,
        A: { pose: ['yoi', { ru: [0.3, -0.3, -0.9], rf: [-0.2, 0.2, -0.97], rc: 1, rhr: -20, lc: 0.4 }] } },
      { cap: '✗ Not like this: thumb inside', txt: 'A thumb under the fingers can be badly hurt when the fist lands. Open the hand and fold it again.', bad: true, dur: 0.3, hold: 2.8,
        A: { pose: ['yoi', { ru: [0.3, -0.3, -0.9], rf: [-0.2, 0.2, -0.97], rc: 1, rhr: -20, lc: 0.4 }] }, cam: cam(150, 2.2, 8), hand: { title: 'Thumb trapped inside', on: 'rHand', az: 184, el: 8, d: 0.36, big: true, tuck: true, bad: true } },
      { hand: { title: 'These two knuckles hit', note: 'Seiken: wrist straight', on: 'rHand', az: 20, el: 42, big: true, d: 0.4, dots: [[-0.0268, 0.058, -0.001], [-0.0088, 0.0605, 0.001]] }, cap: 'Straight wrist, two knuckles', txt: 'Turn the fist so the first two knuckles face forward. The back of the hand and the forearm make one straight line.', dur: 0.9, hold: 2.8,
        A: { pose: ['yoi', { ru: [-0.1, -0.22, -0.97], rf: [-0.1, -0.22, -0.97], rc: 1, rhr: 90, lc: 0.4 }] }, cam: { at: [0.1, 0.98, 3.66], d: 0.8, az: 110, el: 8 } },
    ],
  },
  {
    id: 'zenkutsu', title: 'Front stance (zenkutsu-dachi)', gait: false, cam: cam(90, 3.6, 6, ZS),
    blurb: 'Where each foot goes: step forward one long stride, bend the front knee over the toes, back leg straight.',
    actors: pick('A'),
    init: { A: st('hachiji', 0, 'R', BX, Z0) },
    steps: [
      { cap: 'Start in ready stance', txt: 'Feet a shoulder-width apart, toes forward. Your RIGHT foot stays here for the whole step: imagine a coin under it.', foot: { f: 'R', say: 'stays here, a coin under it', still: true }, dur: 0.8, hold: 2.6,
        A: st('hachiji', 0, 'R', BX, Z0), marks: [feetM('R', 'L')], cam: cam(145, 3.4, 12, [0, 0.7, 4.5]) },
      { cap: 'Step 1: lift the left foot', txt: 'Step 1: lift the LEFT foot and swing it forward in a straight line, hips low and level. Do not step across.', foot: { f: 'L', n: 1, say: 'lifts, swings forward' }, dur: 0.9, hold: 1.6,
        A: st('zenkL', 0, 'R', BX, Z0, lift('zenkL', 'L', 0.11)), marks: [feetM(undefined, 1)], cam: cam(90, 3.6, 6, ZS) },
      { cap: 'Step 2: place it and bend', txt: 'Step 2: put the LEFT foot down, heel first, then the whole foot. Bend the left knee so it sits right over the toes. The right leg stays straight and pushes into the floor.', foot: { f: 'L', n: 2, say: 'heel first, then bend', heel: true }, dur: 0.8, hold: 3.0,
        A: zL, marks: [feetM(1, 2), kneeM('L', 'Knee over toes')], cam: cam(90, 3.4, 5, ZS) },
      { cap: 'Stance length and width', txt: 'The stance is about two shoulder-widths long and one shoulder-width wide, so you are never on a tightrope.', dur: 0.6, hold: 3.0,
        A: zL, marks: [feetM(1, 2), gap(-0.4, Z0 - 0.3, -0.4, Z0 + 0.43, 'about 2 shoulder-widths'), gap(-0.15, Z0 + 0.65, 0.15, Z0 + 0.65, 'one wide')], cam: cam(35, 4.4, 48, [0, 0.45, 4.3]) },
      { cap: 'Back foot angle', txt: 'The back foot points a little outward (about 15 degrees) with the heel flat. If the heel lifts, make the stance a little shorter.', dur: 0.6, hold: 2.8,
        A: zL, marks: [feetM(1, 2)], cam: cam(45, 3.2, 26, [0.1, 0.45, 4.45]) },
      { cap: 'Weight and eyes', txt: 'About 60 percent of your weight is on the front leg. Hips face forward, back straight, eyes forward.', dur: 0.8, hold: 2.8,
        A: zL, marks: [lab('60 / 40', 0, 1.65, Z0 - 0.1, 0.3)], cam: cam(110, 3.6, 8, [0, 0.8, 4.25]) },
    ],
  },
  {
    id: 'kiba', title: 'Horse stance (kiba-dachi)', gait: false, cam: cam(170, 3.5, 10, KC),
    blurb: 'Feet two shoulder-widths apart, toes forward, knees out over the toes, back straight.',
    actors: pick('A'),
    init: { A: st('hachiji', 0, 'R', 0.15, 4.2) },
    steps: [
      { cap: 'Start in ready stance', txt: 'Face the front. Feet shoulder-width apart.', dur: 0.5, hold: 2.0,
        A: st('hachiji', 0, 'R', 0.15, 4.2), marks: [feetM('R', 'L')], cam: cam(170, 3.5, 12, KC) },
      { cap: 'Step 1: right foot out', txt: 'Step 1: step the RIGHT foot to the right, one shoulder-width further. Land with the toes pointing straight ahead.', foot: { f: 'R', n: 1, say: 'one shoulder-width out' }, dur: 1.0, hold: 1.6,
        A: st('hachiji', 0, 'L', -0.15, 4.2, { rax: 0.42, ray: -0.57, lay: -0.57 }), marks: [feetM(1, undefined)], cam: cam(165, 3.5, 12, KC) },
      { cap: 'Step 2: left foot out', txt: 'Step 2: slide the LEFT foot out the same distance, toes forward. The feet are now two shoulder-widths apart and parallel.', foot: { f: 'L', n: 2, say: 'out the same distance' }, dur: 1.0, hold: 2.0,
        A: st('kiba', 0, 'R', 0.32, 4.2), marks: [feetM(1, 2)], cam: cam(170, 3.5, 12, KC) },
      { cap: 'Bend the knees', txt: 'Bend both knees and push them outward over your toes. From above you should see your toes past your knees. Back straight.', dur: 0.9, hold: 3.0,
        A: st('kiba', 0, 'R', 0.32, 4.2), marks: [feetM(1, 2), kneeM('R', 'Knees over toes'), kneeM('L')], cam: cam(160, 3.4, 14, KC) },
      { cap: 'Side view', txt: 'From the side the back is straight, not leaning. Hold for 10 seconds, then stand up. Build up slowly: a child should not hold a deep horse stance for long.', dur: 0.8, hold: 2.8,
        A: st('kiba', 0, 'R', 0.32, 4.2), cam: cam(90, 3.4, 6, KC) },
    ],
  },
  {
    id: 'kokutsu', title: 'Back stance (kokutsu-dachi)', gait: false, cam: cam(90, 3.4, 6, KC2),
    blurb: 'Most of the weight on the bent back leg, front leg long and light, back foot turned out.',
    actors: pick('A'),
    init: { A: st('hachiji', 0, 'R', 0.15, 4.5) },
    steps: [
      { cap: 'Turn the back foot', txt: 'Your RIGHT foot stays where it is. Turn it out so the toes point to your right (about 90 degrees).', foot: { f: 'R', say: 'turns out, stays here', still: true }, dur: 0.8, hold: 2.2,
        A: st('kokuL', 0, 'R', 0.15, 4.6, lift('kokuL', 'L', 0.11)), marks: [feetM(1, undefined)], cam: cam(140, 3.2, 22, KC2) },
      { cap: 'Step 1: left foot forward', txt: 'Step 1: slide the LEFT foot forward about one and a half shoulder-widths, toes forward, only a little weight on it.', foot: { f: 'L', n: 1, say: 'slides forward, light' }, dur: 0.9, hold: 2.2,
        A: st('kokuL', 0, 'R', 0.15, 4.6), marks: [feetM(1, 2)], cam: cam(110, 3.4, 12, KC2) },
      { cap: 'Step 2: sit back', txt: 'Step 2: bend the right knee over the right toes and sit down and back, so about 70 percent of your weight is on the back leg.', dur: 0.8, hold: 3.0,
        A: st('kokuL', 0, 'R', 0.15, 4.6), marks: [feetM(1, 2), kneeM('R', 'Back knee over toes')], cam: cam(90, 3.4, 6, KC2) },
      { cap: 'Seen from above', txt: 'The feet make an "L" shape: front foot straight, back foot sideways. The body is turned about half-way to the side. Chin up, back straight.', dur: 0.7, hold: 3.0,
        A: st('kokuL', 0, 'R', 0.15, 4.6), marks: [feetM(1, 2)], cam: cam(30, 3.4, 58, [0, 0.45, 4.35]) },
    ],
  },
  {
    id: 'gyaku', title: 'Reverse punch (gyaku-zuki)', gait: false, cam: cam(120, 3.4, 8, ZC),
    blurb: 'From a front stance: the back hand punches while the other fist pulls back to the hip and the hips turn square.',
    actors: pick('A'),
    init: { A: zL },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0, 0.8, 4.1], d: 3.3, az: 95, el: 6 }, trace: 'rHand', pathFrom: 1, pathTo: 2, steps: [
      { of: 'init', dur: 0.5, hold: 0.4, say: 'Front stance' },
      { of: 1, dur: 0.16, hold: 0, say: 'Hips turn' },
      { of: 2, dur: 0.13, hold: 0.35, say: 'Punch and pull' },
      { of: 4, dur: 0.5, hold: 0.4, say: 'Back, and reset' },
    ] },
    steps: [
      { cap: 'Start: left front stance', txt: 'Both fists at the hips, palms up (this is hikite). Left foot forward, right foot back, back leg straight.', dur: 0.6, hold: 2.4,
        A: { ...zL, pose: 'zenkL' }, marks: [feetM('R', 'L')], cam: cam(120, 3.4, 8, ZC) },
      { cap: 'Step 1: hips turn', txt: 'Step 1: push off the back foot and turn your hips forward. The punch is made by the hips, not only the arm.', dur: 0.5, hold: 2.0,
        A: { ...zL, pose: ['zenkL_gyaku', { ru: [0.05, -0.4, -0.9], rf: [-0.2, -0.35, -0.88], rhr: 30 }] }, cam: cam(135, 3.2, 6, [0, 0.7, 4.25]) },
      { cap: 'Step 2: punch and pull', txt: 'Step 2: the right fist shoots straight forward, turning over at the end (palm down). At the same moment the left fist is pulled back to the hip, palm up.', dur: 0.35, hold: 2.6,
        A: { ...zL, pose: 'zenkL_gyaku' }, cam: cam(90, 3.4, 6, [0, 0.8, 4.1]) },
      { cap: 'The target', txt: 'Aim at the middle of the body (the solar plexus). Stop the punch at full stretch: elbow slightly bent, shoulder down, never locked hard.', dur: 0.5, hold: 2.6,
        A: { ...zL, pose: 'zenkL_gyaku' }, marks: [lab('Aim at the belly', 0, 1.3, Z0 - 1.0, 0.3)], cam: cam(80, 3.4, 6, [0, 0.9, 4.0]) },
      { cap: 'Pull back and reset', txt: 'Bring the punching fist back to the hip, palm up, and stand up from the stance. Breathe out as you punch.', dur: 0.7, hold: 2.0,
        A: { ...zL, pose: 'zenkL' }, cam: cam(120, 3.4, 8, ZC) },
      { cap: 'High view: the hips', txt: 'From above and in front: before the punch the hips are turned a little; at the end they face the front. The turn is where the power comes from.', dur: 0.5, hold: 2.8,
        A: { ...zL, pose: 'zenkL_gyaku' }, cam: cam(160, 3.2, 42, [0, 0.7, 4.2]) },
    ],
  },
  {
    id: 'oizuki', title: 'Stepping punch (oi-zuki)', gait: false, cam: cam(100, 3.6, 8, ZC),
    blurb: 'Step forward into a front stance, with the punch on the same side as the front foot.',
    actors: pick('A'),
    init: { A: zL },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0, 0.8, 4.0], d: 3.7, az: 90, el: 6 }, steps: [
      { of: 'init', dur: 0.5, hold: 0.4, say: 'Front stance' },
      { of: 1, dur: 0.4, hold: 0, say: 'Back foot comes forward' },
      { of: 2, dur: 0.28, hold: 0.9, say: 'Land and punch together' },
    ] },
    steps: [
      { cap: 'Start: left front stance', txt: 'Right fist at the hip. Left foot forward. You will step the RIGHT foot forward past the left.', dur: 0.5, hold: 2.2,
        A: { ...zL, pose: 'zenkL' }, marks: [feetM('R', 'L')], cam: cam(100, 3.6, 8, ZC) },
      { cap: 'Step 1: back foot comes forward', txt: 'Step 1: the RIGHT foot slides forward close to the left, passing it without touching. Keep your head at the same height, no bobbing.', foot: { f: 'R', n: 1, say: 'slides up to the left' }, dur: 0.9, hold: 1.8,
        A: st('stepMid', 0, 'L', -BX, Z0 - 0.3), marks: [feetM(undefined, undefined)], cam: cam(90, 3.6, 6, [0, 0.75, 4.0]) },
      { cap: 'Step 2: land and punch together', txt: 'Step 2: the RIGHT foot lands one long stride ahead as the right fist punches. The punch and the landing arrive at the same moment.', foot: { f: 'R', n: 2, say: 'lands one stride ahead' }, dur: 0.8, hold: 3.0,
        A: st('zenkR_oi', 0, 'L', -BX, Z0 - 0.3), marks: [feetM(2, 1), kneeM('R', 'Front knee over toes')], cam: cam(90, 3.8, 6, [0, 0.8, 3.85]) },
      { cap: 'Back leg straight', txt: 'The left leg is now the straight back leg. Check the stance again: two shoulder-widths long, one wide, heel down.', dur: 0.5, hold: 2.6,
        A: st('zenkR_oi', 0, 'L', -BX, Z0 - 0.3), marks: [feetM(2, 1)], cam: cam(60, 3.6, 14, [0, 0.6, 3.9]) },
    ],
  },
  {
    id: 'blocks', title: 'The four blocks', gait: false, cam: cam(160, 3.9, 6, ZB),
    blurb: 'Rising block (age-uke), outside block (soto-uke), inside block (uchi-uke) and low block (gedan-barai).',
    actors: pick('A'),
    init: { A: zL },
    steps: [
      { cap: 'Low block: gedan-barai', txt: 'Defends the belly and legs. The blocking arm crosses the chest, then sweeps down to a fist above the front thigh. Hikite on the other side.', dur: 0.7, hold: 3.0,
        A: { ...zL, pose: 'zenkL_gedan' }, cam: cam(160, 3.9, 6, ZB) },
      { cap: 'Rising block: age-uke', txt: 'Defends the face. The forearm rises up in front, ending a fist-width above the forehead, like a roof over your head.', dur: 0.7, hold: 3.0,
        A: { ...zL, pose: 'zenkL_age' }, cam: cam(165, 3.9, 4, [0, 0.9, 4.2]) },
      { cap: 'Outside block: soto-uke', txt: 'Sweeps an attack from the outside towards the middle. The fist ends at shoulder height, one fist from the body, forearm upright.', dur: 0.7, hold: 3.0,
        A: { ...zL, pose: 'zenkL_soto' }, cam: cam(160, 3.9, 6, ZB) },
      { cap: 'Inside block: uchi-uke', txt: 'Sweeps an attack from the inside towards the outside. The elbow is lower and further out than in soto-uke, fist at shoulder height.', dur: 0.7, hold: 3.0,
        A: { ...zL, pose: 'zenkL_uchi' }, cam: cam(160, 3.9, 6, ZB) },
      { cap: 'Slow and safe at first', txt: 'Practise each block in the air, then against a parent who moves a slow punch and stops it before it touches.', dur: 0.8, hold: 2.6,
        A: { ...zL, pose: 'zenkL_gedan' }, cam: cam(145, 4.0, 8, ZB) },
    ],
  },
  {
    id: 'maegeri', title: 'Front kick (mae-geri)', gait: false, cam: cam(90, 3.4, 6, KK),
    blurb: 'Lift the knee, snap the foot out, snap it back, set it down. Hips forward, toes pulled back.',
    actors: pick('A'),
    init: { A: st('maeStart', 0, 'L', -0.1, 4.5) },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0, 0.75, 4.2], d: 3.4, az: 90, el: 6 }, trace: 'rFoot', pathFrom: 1, pathTo: 2, steps: [
      { of: 'init', dur: 0.5, hold: 0.3, say: 'Stand tall' },
      { of: 1, dur: 0.3, hold: 0.03, say: 'Knee up' },
      { of: 2, dur: 0.14, hold: 0.05, say: 'Snap out' },
      { of: 3, dur: 0.18, hold: 0.05, say: 'Snap back' },
      { of: 4, dur: 0.35, hold: 0.6, say: 'Set it down' },
    ] },
    steps: [
      { cap: 'Start: stand on the left leg', txt: 'Fists up. Left foot flat, knee soft. All your balance is on the LEFT foot, which stays on the same spot for the whole kick.', foot: { f: 'L', say: 'standing foot, flat', still: true }, dur: 0.8, hold: 2.2,
        A: st('maeStart', 0, 'L', -0.1, 4.5), marks: [feetM(undefined, 'L')], cam: cam(110, 3.4, 8, KK) },
      { cap: 'Step 1: knee up (chamber)', txt: 'Step 1: the LEFT foot stays flat on the floor. Pull the right knee up and forward to belt height. The foot hangs under the knee, toes pulled back.', foot: { f: 'L', say: 'stays on the same spot', still: true }, dur: 0.8, hold: 2.8,
        A: st('maeChamber', 0, 'L', -0.1, 4.5), marks: [feetM(undefined, 'L')], cam: cam(90, 3.4, 6, KK) },
      { cap: 'Step 2: snap out', txt: 'Step 2: snap the lower leg straight forward, as if kicking a ball in front of you. Hit with the ball of the foot, toes pulled back.', dur: 0.25, hold: 2.6,
        A: st('maeKick', 0, 'L', -0.1, 4.5), cam: cam(90, 3.4, 6, KK) },
      { cap: 'Step 3: snap back', txt: 'Step 3: pull the foot straight back to the knee-up position, as fast as it went out. Do not let the leg drop.', dur: 0.4, hold: 2.0,
        A: st('maeChamber', 0, 'L', -0.1, 4.5), cam: cam(90, 3.4, 6, KK) },
      { cap: 'Step 4: set down', txt: 'Step 4: put the RIGHT foot down and bend the knees to land softly. Or land back where you started.', foot: { f: 'R', say: 'down softly' }, dur: 0.8, hold: 2.4,
        A: st('maeStart', 0, 'L', -0.1, 4.5), marks: [feetM('R', 'L')], cam: cam(110, 3.4, 8, KK) },
      { cap: 'Kick height', txt: 'Kids kick at belt height first (chudan). Do not force the leg higher: flexibility comes with time.', dur: 0.6, hold: 2.6,
        A: st('maeKick', 0, 'L', -0.1, 4.5), marks: [lab('Belt height is enough', 0, 1.5, Z0 - 1.0, 0.32)], cam: cam(75, 3.6, 6, [0, 0.85, 4.1]) },
    ],
  },
  {
    id: 'mawashi', title: 'Roundhouse kick (mawashi-geri)', gait: false, cam: cam(90, 3.4, 6, KK),
    blurb: 'Knee up and across, turn the standing foot and hips, flick the lower leg. Belt height only.',
    actors: pick('A'),
    init: { A: st('mawStart', 0, 'L', -0.1, 4.5) },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0, 0.75, 4.2], d: 3.5, az: 110, el: 8 }, trace: 'rFoot', pathFrom: 1, pathTo: 2, steps: [
      { of: 'init', dur: 0.5, hold: 0.3, say: 'Sideways on' },
      { of: 1, dur: 0.34, hold: 0.03, say: 'Knee up and across' },
      { of: 3, dur: 0.18, hold: 0.06, say: 'Turn the foot and flick' },
      { of: 4, dur: 0.28, hold: 0.1, say: 'Fold it back' },
      { of: 'init', dur: 0.4, hold: 0.6, say: 'Land' },
    ] },
    steps: [
      { cap: 'Start: sideways on', txt: 'Your body is turned a little to the right. Left foot is the standing foot. Fists up.', foot: { f: 'L', say: 'standing foot', still: true }, dur: 0.8, hold: 2.2,
        A: st('mawStart', 0, 'L', -0.1, 4.5), cam: cam(120, 3.4, 8, KK) },
      { cap: 'Step 1: knee up and across', txt: 'Step 1: lift the right knee up and out, pointing at the target. The foot is tucked back, as if you were sitting.', dur: 0.6, hold: 2.8,
        A: st('mawChamber', 0, 'L', -0.1, 4.5), cam: cam(100, 3.4, 8, KK) },
      { cap: 'Step 2: turn the standing foot', txt: 'Step 2: spin on the ball of the LEFT foot so the heel points at the target. This protects the knee. Hips turn with the kick.', foot: { f: 'L', say: 'spins, heel to the target', still: true }, dur: 0.8, hold: 2.8,
        A: st('mawKick', 0, 'L', -0.1, 4.5), marks: [feetM(undefined, 'L')], cam: cam(-135, 3.2, 22, [-0.1, 0.5, 4.35]) },
      { cap: 'Step 3: flick the lower leg', txt: 'Step 3: the lower leg flicks out like a whip. The top of the foot touches the target at belt height. Keep the standing knee soft.', dur: 0.2, hold: 2.6,
        A: st('mawKick', 0, 'L', -0.1, 4.5), cam: cam(90, 3.4, 6, KK) },
      { cap: 'Step 4: fold and land', txt: 'Step 4: fold the leg back to knee-up, turn the hips back and set the foot down. Never swing the leg without control.', dur: 0.7, hold: 2.4,
        A: st('mawChamber', 0, 'L', -0.1, 4.5), cam: cam(100, 3.4, 8, KK) },
    ],
  },
  {
    id: 'yoko', title: 'Side kick (yoko-geri)', gait: false, cam: cam(10, 3.6, 8, YK),
    blurb: 'Body sideways, knee up, then push the blade of the foot out sideways. A skill for later, with care.',
    actors: pick('A'),
    init: { A: st('yokoStart', 0, 'L', -0.1, 4.5) },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0.3, 0.75, 4.45], d: 3.5, az: 10, el: 7 }, trace: 'rFoot', pathFrom: 1, pathTo: 2, steps: [
      { of: 'init', dur: 0.5, hold: 0.3, say: 'Sideways on' },
      { of: 1, dur: 0.34, hold: 0.05, say: 'Knee up' },
      { of: 2, dur: 0.2, hold: 0.12, say: 'Thrust out' },
      { of: 3, dur: 0.3, hold: 0.1, say: 'Fold back' },
      { of: 'init', dur: 0.4, hold: 0.6, say: 'Set it down' },
    ] },
    steps: [
      { cap: 'Start: sideways', txt: 'Turn your body so the target is on your right side. Left foot is the standing foot.', foot: { f: 'L', say: 'standing foot', still: true }, dur: 0.8, hold: 2.2,
        A: st('yokoStart', 0, 'L', -0.1, 4.5), cam: cam(10, 3.4, 8, YK) },
      { cap: 'Step 1: knee up', txt: 'Step 1: pull the right knee up to the chest, foot tucked in, toes pulled back.', dur: 0.6, hold: 2.8,
        A: st('yokoChamber', 0, 'L', -0.1, 4.5), cam: cam(10, 3.4, 8, YK) },
      { cap: 'Step 2: thrust out', txt: 'Step 2: push the foot out sideways, heel first. The outer edge (the blade) of the foot touches. Lean slightly away and look over your shoulder.', dur: 0.3, hold: 3.0,
        A: st('yokoKick', 0, 'L', -0.1, 4.5), cam: cam(10, 3.6, 6, YK) },
      { cap: 'Step 3: fold back and set down', txt: 'Step 3: fold the leg back in and set the foot down. This kick needs balance and flexibility: practise low first and ask your instructor.', dur: 0.7, hold: 2.6,
        A: st('yokoChamber', 0, 'L', -0.1, 4.5), cam: cam(10, 3.4, 8, YK) },
    ],
  },
];

export const LESSONS = [...SET1, ...MORE];
export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
