// More 3D lessons: kata, partner and pad work, counting, warm-up, stretching, small spaces and safety.
import { ACT, pick, st, wf, lift, cam, feetM, kneeM, lab, gap, zone, C, BX, Z0 } from './lessonkit.js';

const PS = { ...ACT.P, prop: 'shield', propColor: '#d63a2f' };
const PM = { ...ACT.P, prop: 'mitts', propColor: '#e8b21c' };
const zL = st('zenkL', 0, 'R', BX, Z0);
const m0 = st('yoi', 0, 'R', 0.15, 4.5);
const m1 = st('zenkL_gedan', 90, 'R', 0.15, 4.5);
const m2 = st('zenkR_oi', 90, 'L', ...wf(m1, 'L'));
const m3 = st('zenkR_gedan', -90, 'L', ...wf(m2, 'L'));
const topCam = { at: [-0.2, 0, 4.3], d: 4.8, az: 0, el: 85 };

export const MORE = [
  {
    id: 'kata', title: 'Kata: first moves of a Heian-style form', gait: false, cam: topCam,
    blurb: 'A short kata walk-through with its footprints (embusen): turn, low block, step and punch, turn back.',
    actors: pick('A'),
    init: { A: m0 },
    steps: [
      { cap: 'Start: ready (yoi)', txt: 'Face the front (up the page). Feet a shoulder-width apart, fists at the belt. Look to the left before you move.', dur: 0.6, hold: 2.4,
        A: m0, marks: [feetM('R', 'L'), lab('Front', 0, 0.3, 1.4, 0.36)], cam: topCam },
      { cap: 'Move 1: turn left, low block', txt: 'Look left, then step the LEFT foot out to the left and turn to face left, into a left front stance with a low block. The RIGHT foot stays in place.', foot: { f: 'L', n: 1, say: 'out, turn to the left' }, dur: 1.1, hold: 3.0,
        A: m1, marks: [feetM('R', 1)] },
      { cap: 'Move 2: step and punch', txt: 'Step the RIGHT foot forward (still facing left) into a right front stance with a right punch. The LEFT foot stays where it is.', foot: { f: 'R', n: 2, say: 'forward, one long step' }, dur: 1.0, hold: 3.0,
        A: m2, marks: [feetM(2, 'L')] },
      { cap: 'Move 3: turn right round', txt: 'Pivot and turn all the way round to face the other way, into a right front stance with a low block. Keep your hips level as you turn.', dur: 1.1, hold: 3.0,
        A: m3, marks: [feetM(3, 'L')] },
      { cap: 'Side view of a turn', txt: 'Learn the footprints by walking them slowly with no arms. Then add the arms. Clubs teach slightly different versions: follow your instructor.', dur: 0.8, hold: 2.6,
        A: m3, marks: [feetM(3, 'L')], cam: cam(60, 5, 14, [wf(m3, 'L')[0], 0.8, wf(m3, 'L')[1]]) },
    ],
  },
  {
    id: 'kumite', title: 'Partner drill: controlled punch (ippon-kumite style)', gait: false, cam: cam(85, 5.0, 8, [0, 0.8, 3.75]),
    blurb: 'Distance, a slow step in, and a punch that STOPS a hand away from the body. Taking turns.',
    actors: pick('A', 'B'),
    init: { A: st('kamae', 0, 'L', -0.1, 5.0), B: st('kamaeL', 180, 'R', 0.1, 2.4) },
    steps: [
      { cap: 'Bow and find the distance', txt: 'Bow, then stand in your fighting stance (kamae) about two arm-lengths apart. This gap is called maai.', dur: 0.9, hold: 2.6,
        A: st('kamae', 0, 'L', -0.1, 5.0), B: st('kamaeL', 180, 'R', 0.1, 2.4), marks: [gap(0.8, 4.4, 0.8, 2.9, 'two arm-lengths')], cam: cam(85, 5.0, 10, [0, 0.8, 3.75]) },
      { cap: 'Step in slowly', txt: 'The attacker slides the front foot in, then the back foot follows. Slow, steady, no stamping.', dur: 0.9, hold: 2.0,
        A: st('kamaeStep', 0, 'L', -0.1, 4.55), cam: cam(90, 4.6, 6, [0, 0.8, 3.75]) },
      { cap: 'Controlled punch', txt: 'Step 1: punch with the back hand to the belly, slowly. Step 2: STOP the fist a hand-width short of the body. No touching.', dur: 0.8, hold: 2.8,
        A: st('zenkL_gyaku', 0, 'R', 0.12, 4.9), marks: [lab('Stop one hand away', 0.4, 1.1, 3.3, 0.3)], cam: cam(90, 4.4, 6, [0, 0.85, 3.65]) },
      { cap: 'The partner blocks', txt: 'The partner blocks with a low block or an outside block, calmly. Blocking is practice, not a fight.', dur: 0.8, hold: 2.6,
        B: st('zenkR_gedan', 180, 'L', -0.1, 2.5), cam: cam(120, 4.2, 8, [0, 0.85, 3.4]) },
      { cap: 'Bow and swap', txt: 'Bow, thank your partner, and swap roles. Never hit the head. Never go fast or hard. A parent or instructor stays close.', dur: 0.9, hold: 2.6,
        A: st('musubi', 0, 'R', 0.04, 4.9), B: st('musubi', 180, 'R', 0.04, 2.5), cam: cam(85, 5.0, 8, [0, 0.8, 3.75]) },
    ],
  },
  {
    id: 'shield', title: 'Kick-shield drill with a parent', gait: false, cam: cam(90, 5.0, 8, [0, 0.85, 3.75]),
    blurb: 'The parent holds the shield still at belt height. The child kicks at a steady pace, then stops. Parent steps back after each set.',
    actors: { A: ACT.A, P: PS },
    init: { A: st('maeStart', 0, 'L', -0.1, 4.7), P: st('hold', 180, 'L', 0.14, 2.85) },
    steps: [
      { cap: 'Parent set-up', txt: 'Feet shoulder-width, knees soft, one foot slightly back. Hold the shield with both hands against your belly, at the child\'s belt height. Stand on a mat.', dur: 0.8, hold: 2.8,
        marks: [zone(-0.6, 2.0, 0.6, 2.7, C.gold, 'Parent zone', 0.25)], cam: cam(110, 4.6, 14, [0, 0.8, 3.3]) },
      { cap: 'Distance', txt: 'Stand so the child\'s foot just reaches the shield at full stretch. Too close = jammed knee. Too far = a lunge.', dur: 0.8, hold: 2.6,
        A: st('maeStart', 0, 'L', -0.1, 4.7), marks: [gap(0.55, 4.5, 0.55, 3.45, 'one kick away')], cam: cam(90, 5.0, 10, [0, 0.8, 3.75]) },
      { cap: 'Child: knee up', txt: 'The child pulls the knee up (chamber) and says "ichi".', dur: 0.6, hold: 2.2,
        A: st('maeChamber', 0, 'L', -0.1, 4.7), cam: cam(90, 4.2, 6, [0, 0.8, 3.9]) },
      { cap: 'Child: kick the shield', txt: 'Snap the ball of the foot into the shield, then pull back. The parent lets the shield give a little with the kick.', dur: 0.25, hold: 2.6,
        A: st('maeKick', 0, 'L', -0.1, 4.7), cam: cam(90, 4.2, 6, [0, 0.8, 3.9]) },
      { cap: 'Reset and rest', txt: 'Foot down, shake it out, breathe. Do 5 kicks per leg, then swap roles or rest. Stop at once if anything hurts.', dur: 0.8, hold: 2.4,
        A: st('maeStart', 0, 'L', -0.1, 4.7), marks: [lab('5 kicks, then a rest', 0, 1.7, 4.0)], cam: cam(90, 5.0, 8, [0, 0.85, 3.75]) },
    ],
  },
  {
    id: 'mitts', title: 'Pad work with focus mitts', gait: false, cam: cam(100, 4.4, 8, [0, 0.85, 4.1]),
    blurb: 'The parent holds two mitts, palms in. The child punches the mitt centre with a straight punch, one at a time.',
    actors: { A: ACT.A, P: PM },
    init: { A: st('zenkL', 0, 'R', 0.15, 4.9), P: st('holdMitts', 180, 'L', 0.0, 3.35) },
    steps: [
      { cap: 'Parent: hold the mitts', txt: 'Hold the mitts at the child\'s chest height, a little in front of your shoulders, with the pad facing the child. Wrists straight, elbows soft.', dur: 0.8, hold: 2.8, cam: cam(115, 4.4, 10, [0, 0.9, 3.9]) },
      { cap: 'Child: right punch', txt: 'The child says "ichi" and punches the right mitt with a gyaku-zuki: hips turn, fist turns over, hit with the first two knuckles.', dur: 0.4, hold: 2.6,
        A: st('zenkL_gyaku', 0, 'R', 0.15, 4.9), cam: cam(90, 4.2, 6, [0, 0.85, 4.15]) },
      { cap: 'Child: left punch', txt: 'Then "ni" with the left punch at the left mitt. Return the fist to the hip each time.', dur: 0.4, hold: 2.4,
        A: st('zenkL_oi', 0, 'R', 0.15, 4.9), cam: cam(-90, 4.2, 6, [0, 0.85, 4.15]) },
      { cap: 'Parent: move the target', txt: 'Slowly move the mitts a little (up, down, left, right). The child follows with the eyes and the hips. Keep the pace of a walk, not a race.', dur: 0.7, hold: 2.6,
        A: st('zenkL_gyaku', 0, 'R', 0.15, 4.9), cam: cam(100, 4.4, 8, [0, 0.85, 4.1]) },
    ],
  },
  {
    id: 'counting', title: 'Counting in Japanese', gait: false, cam: cam(100, 3.6, 6, [0, 0.85, 4.15]),
    blurb: 'Ichi, ni, san, shi, go: count punches out loud. A loud voice (kiai) helps you breathe out and keep time.',
    actors: pick('A'),
    init: { A: zL },
    steps: [
      { cap: 'Ichi (1)', txt: 'First punch: right fist. Count out loud: "ichi".', dur: 0.4, hold: 1.8, A: { ...zL, pose: 'zenkL_gyaku' }, marks: [lab('ichi (1)', 0, 1.7, Z0 - 0.3, 0.4)] },
      { cap: 'Ni (2)', txt: 'Second punch: left fist. "Ni". Breathe out on every punch.', dur: 0.4, hold: 1.8, A: { ...zL, pose: 'zenkL_oi' }, marks: [lab('ni (2)', 0, 1.7, Z0 - 0.3, 0.4)] },
      { cap: 'San (3)', txt: 'Right again. "San".', dur: 0.4, hold: 1.8, A: { ...zL, pose: 'zenkL_gyaku' }, marks: [lab('san (3)', 0, 1.7, Z0 - 0.3, 0.4)] },
      { cap: 'Shi (4)', txt: 'Left. "Shi" (some say "yon"). Then go on: go (5), roku (6), shichi (7), hachi (8), ku (9), ju (10).', dur: 0.4, hold: 2.4, A: { ...zL, pose: 'zenkL_oi' }, marks: [lab('shi (4)', 0, 1.7, Z0 - 0.3, 0.4)] },
      { cap: 'Kiai on the last one', txt: 'On the last count give one loud, short shout "kiai" from the belly. It is a breath, not a scream. Rules for shouting vary by club.', dur: 0.5, hold: 2.6, A: { ...zL, pose: 'zenkL_gyaku' }, marks: [lab('kiai!', 0, 1.7, Z0 - 0.3, 0.4)] },
    ],
  },
  {
    id: 'warmup', title: 'Warm-up moves', cam: cam(150, 3.6, 12, [-1.5, 0.8, 1.0]),
    blurb: 'Each move at real speed, then slowly, then together with a counter. Always before training.',
    actors: pick('A'),
    init: { A: { x: -1.5, z: 1.0, face: 0, pose: 'stand' } },
    // `move` names a repeating move in moves.js. Tap "Keep repeating" on the picture to stay on one move.
    steps: [
      { cap: 'Jog (2 minutes)', txt: 'Easy jogging around the room or on the spot, light on your feet. Swing the arms.', move: 'jog' },
      { cap: 'Jumping jacks', txt: 'Feet out and arms up, feet in and arms down. 15 to 20, soft landings.', move: 'jacks' },
      { cap: 'Arm circles', txt: 'Big slow circles with straight arms: 10 forwards, 10 backwards.', move: 'armCircles' },
      { cap: 'Trunk twists', txt: 'Feet apart, turn your upper body left and right, arms out. Look over your shoulder.', move: 'twists' },
      { cap: 'Knee lifts', txt: 'Lift each knee to belt height 10 times. This warms up the front-kick muscles.', move: 'highKnees' },
      { cap: 'Leg swings', txt: 'Hold a wall. Swing one long leg forward and back, easily, 8 times each. Never force the height.', move: 'legSwings' },
      { cap: 'Balance on one leg', txt: 'Stand on one leg for 10 seconds each side. Eyes on one spot.', move: 'oneLeg' },
    ],
  },
  {
    id: 'stretch', title: 'Cool-down and gentle stretching', gait: false, cam: cam(120, 4.2, 14, [0, 0.5, 3.6]),
    blurb: 'Slow breathing and easy stretches after training. Stop at the first feeling of a stretch, never force it.',
    actors: pick('A'),
    init: { A: { x: 0, z: 3.6, face: 0, pose: 'stand' } },
    steps: [
      { cap: 'Slow walk and breathe', txt: 'Walk slowly, breathing in through the nose and out through the mouth, until your breathing is calm.', dur: 0.8, hold: 2.2, A: { pose: 'armsUp' } },
      { cap: 'Front thigh stretch', txt: 'Stand on one leg, hold the other foot behind you. Knees side by side. Hold 20 seconds each side.', move: 'quad' },
      { cap: 'Low lunge stretch', txt: 'Step forward into a gentle lunge and sink the hips. Keep the front knee over the toes. 20 seconds each side.', move: 'hipLunge' },
      { cap: 'Seated reach', txt: 'Sit with the legs straight and reach forward slowly. Stop where you feel a mild stretch. No bouncing and no forcing the splits: growing bodies need patience.', dur: 0.9, hold: 3.0, A: { x: 0, z: 3.6, pose: 'sitReach' } },
    ],
  },
  {
    id: 'space', title: 'Small-space set-up (apartment)', gait: false, venue: 'living', cam: { at: [0, 0.8, 0.3], d: 6.4, az: 20, el: 26 },
    blurb: 'A living room mat is enough for stances, punches and slow kicks. Clear the space and protect the floor.',
    actors: pick('A'),
    init: { A: st('zenkL', 0, 'R', 0.15, 1.4) },
    steps: [
      { cap: 'Find a clear 2 m by 2 m', txt: 'Move the table and chairs. You need a square about two big steps each way, with no sharp corners around it.', dur: 0.8, hold: 2.6,
        marks: [zone(-1.0, -0.9, 1.0, 1.1, C.good, 'Clear zone 2 x 2 m', 0.3)], cam: { at: [0, 0.8, 0.3], d: 7, az: 0, el: 60 } },
      { cap: 'Use a mat or rug', txt: 'A yoga mat or a non-slip rug stops slips on a smooth floor. Bare feet are best. Check for loose cables and toys.', dur: 0.8, hold: 2.6, A: st('hachiji', 0, 'R', 0.15, 1.4) },
      { cap: 'Stances and punches fit', txt: 'A front stance is under 1 m long, so stances, punches and blocks work fine in a small room.', dur: 0.8, hold: 2.6, A: st('zenkL_gyaku', 0, 'R', 0.15, 1.4), marks: [feetM(1, 2)], cam: { at: [0, 0.8, 0.3], d: 6, az: 40, el: 20 } },
      { cap: 'Kicks only slowly, low and away from furniture', txt: 'Do kicks slowly at knee height, and face an open wall space, not a table or a window. Skip jumping and spinning indoors.', dur: 0.8, hold: 2.8, A: st('maeChamber', 0, 'L', -0.1, 1.4) },
      { cap: 'Neighbours and noise', txt: 'No stamping or loud kiai in an apartment. Use soft feet and a quiet voice. A foam mat reduces the noise.', dur: 0.8, hold: 2.6, A: st('musubi', 0, 'R', 0.04, 1.4) },
    ],
  },
  {
    id: 'courtyard', title: 'Society ground or terrace', gait: false, venue: 'courtyard', cam: cam(30, 8, 22, [0, 0.8, 3.6]),
    blurb: 'Practise on a flat, clean ground in the shade. Cones mark the training square. Parent watches from the edge.',
    actors: pick('A', 'P'),
    props: [{ t: 'cone', x: -2, z: 1.6 }, { t: 'cone', x: 2, z: 1.6 }, { t: 'cone', x: -2, z: 5.6 }, { t: 'cone', x: 2, z: 5.6 }],
    init: { A: st('zenkL', 0, 'R', 0.15, 4.2), P: { x: 3.4, z: 4.2, face: -90, pose: 'musubi' } },
    steps: [
      { cap: 'Mark a square with 4 cones', txt: 'Four cones, 4 m by 4 m. This is the training square. Everyone stays inside it.', dur: 0.8, hold: 2.6, marks: [zone(-2, 1.6, 2, 5.6, C.good, 'Training square', 0.18)], cam: { at: [0, 0, 3.6], d: 12, az: 0, el: 60 } },
      { cap: 'Check the ground', txt: 'Look for stones, glass, wet patches and holes. Practise barefoot only on clean, smooth ground; otherwise wear light sports shoes.', dur: 0.8, hold: 2.6, A: st('hachiji', 0, 'R', 0.15, 4.2), cam: cam(30, 6, 16, [0, 0.8, 3.8]) },
      { cap: 'Parent on the side', txt: 'Stand where you can see the whole square. Keep younger children away from the practice area.', dur: 0.8, hold: 2.4, A: st('zenkL_gyaku', 0, 'R', 0.15, 4.2), P: { pose: 'musubi' } },
      { cap: 'Sun, water, shade', txt: 'Train early morning or late afternoon. Drink water before and after. Take a break in the shade if it is hot.', dur: 0.8, hold: 2.6, A: st('musubi', 0, 'R', 0.04, 4.2), cam: cam(30, 8, 22, [0, 0.8, 3.6]) },
    ],
  },
  {
    id: 'safety', title: 'Safe partner and pad work', gait: false, cam: cam(70, 6.4, 10, [0, 0.9, 3.8]),
    blurb: 'Where we aim, where we never aim, and the rules that keep training safe: light touch, no contact to the head, stop signals.',
    actors: { A: ACT.A, P: PS },
    init: { A: st('maeStart', 0, 'L', -0.1, 4.7), P: st('hold', 180, 'L', 0.14, 2.85) },
    steps: [
      { cap: 'Targets: the pad or shield only', txt: 'Hit the pad or shield, never a person. For partner drills the punch stops a hand away from the body.', dur: 0.8, hold: 2.8,
        marks: [zone(-0.5, 2.3, 0.5, 3.2, C.good, 'Pad: yes', 0.3)] },
      { cap: 'Never the head, neck or joints', txt: 'No hits to the head, face, neck, spine, knees or groin. No choking, no joint locks and no throws in this plan.', dur: 0.8, hold: 2.8,
        marks: [lab('Never the head or neck', 0, 1.9, 3.2, 0.34, 'rgba(200,40,30,.9)')] },
      { cap: 'Stop signal', txt: 'Agree a stop word ("stop!") and a tap. When either person says stop, both freeze at once.', dur: 0.8, hold: 2.6, A: st('maeChamber', 0, 'L', -0.1, 4.7) },
      { cap: 'Gear and floor', txt: 'Use a mat, a mouth guard and gloves or mitts if your club asks for them. Remove jewellery, trim nails, tie back hair.', dur: 0.8, hold: 2.6, A: st('maeStart', 0, 'L', -0.1, 4.7) },
      { cap: 'Rules vary: check your club', txt: 'Rules and kids\' formats differ between federations (for example WKF) and clubs. Check your club or federation. Sparring is best learned with a qualified instructor.', dur: 0.8, hold: 3.0, A: st('musubi', 0, 'R', 0.04, 4.7) },
    ],
  },
];
