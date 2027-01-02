// 3D lessons. Each lesson is a short animation made of steps. Floor coordinates are in metres: x across (the child's right is +x when facing -z),
// z along (the child faces -z at face 0). face 90 turns to the child's left. A = the child (right-handed), B = a second child, P = the parent / coach.
// Footprints: step.feet = ['A'] draws a footprint under each foot on the floor (blue = right, orange = left) exactly where the pose puts it,
// step.knees = ['A'] draws a dashed line from each knee to the floor (the knee should stay above the toes), step.feetNum = { A: { R: 1, L: 2 } } numbers them.
import { plant } from './poses.js';

const kid = (label, o = {}) => ({ label, shirt: '#f4efe4', trim: '#c0282d', shorts: '#1e2430', belt: '#d8352b', hair: '#2b1d14', ...o });
const ACT = {
  A: kid('You', { band: '#ffffff', beltFollow: true }),
  B: kid('Friend', { shirt: '#2b6cb0', trim: '#f3c13a', belt: '#ffffff', skin: '#efc29b', hair: '#1c1c1c', labelBg: 'rgba(43,108,176,.9)' }),
  P: { label: 'Parent', shirt: '#2f6f4f', trim: '#f3c13a', shorts: '#2a2a2a', belt: '#111111', hair: '#3a2a1c', scale: 1.22, skin: '#d99d6d', labelBg: 'rgba(47,111,79,.9)' },
};
const pick = (...ids) => Object.fromEntries(ids.map((i) => [i, ACT[i]]));
const withHold = (holds, extra = {}) => ({ ...ACT.P, holds, ...extra });
const C = { out: '#ff5a36', good: '#1fa64a', blue: '#2b6cb0', gold: '#ffd23f' };
const lab = (text, x, y, z, s = 0.42) => ({ t: 'label', text, x, y, z, s });
// camera helpers around the child A
const cam = (d, az, el = 8, y) => ({ at: 'A', d, az, el, ...(y ? {} : {}) });
const FRONT = (d = 3.6) => cam(d, 0, 8), SIDE = (d = 3.8) => cam(d, 90, 7), BACK = (d = 3.6) => cam(d, 180, 10), TOP = (d = 3.4) => ({ at: 'A', d, az: 0, el: 88 });
// the child with a foot planted: st('horse', 'R', 0.3, 0) puts the right ankle at (0.3, 0)
const st = (spec, foot, x, z, face = 0) => plant(spec, foot, x, z, face);

export const LESSONS = [
  // ------------------------------------------------------------------ SALUTE
  {
    id: 'salute', title: 'Bao quan li: the salute', cam: FRONT(4),
    blurb: 'How we greet the teacher, the mat and each other: left palm over right fist.',
    actors: pick('A'), init: { A: st('attention', 'R', 0.075, 0, 180) },
    steps: [
      { cap: 'Stand tall, feet together', txt: 'Heels together, toes forward, back straight, eyes ahead. Fists rest at your waist with the palms up. Stand like a tree.', dur: 0.8, hold: 2.6, cam: FRONT(3.6),
        A: { ...st('attention', 'R', 0.075, 0, 180) }, feet: ['A'], marks: [lab('Feet together', 0, 0.5, -0.45, 0.34)] },
      { cap: 'Make the salute', txt: 'Open your left hand with the fingers together and cover your right fist. Hold them at the middle of your chest, a fist-length away from your body.', dur: 1.0, hold: 2.8, cam: cam(2.6, 25, 8),
        A: { pose: 'salute' }, marks: [lab('Left palm covers right fist', 0, 1.55, 0.2, 0.36)] },
      { cap: 'Bow with your eyes up first', txt: 'Look at the person, then lean forward a little from the waist. Keep your back flat. Come back up slowly.', dur: 0.9, hold: 2.6, cam: SIDE(3.4),
        A: { pose: 'saluteBow' } },
      { cap: 'Back to attention', txt: 'Hands return to the waist. Say "osu" or "thank you" if your teacher does. Repeat when you step on or off the mat.', dur: 0.9, hold: 2.4, cam: FRONT(3.6),
        A: { pose: 'attention' } },
    ],
  },

  // ------------------------------------------------------------------ HANDS
  {
    id: 'hands', title: 'Fist, palm and hook', cam: { at: [-0.02, 1.1, 0.45], d: 0.6, az: 15, el: 12 },
    blurb: 'The three hand shapes of kung fu: quan (fist), zhang (palm) and gou (hook).',
    actors: pick('A'), init: { A: st('palmShow', 'R', 0.075, 0, 180) },
    steps: [
      { cap: 'Quan: the fist', txt: 'Roll the fingers into the palm tightly, then close the thumb over the middle of the first two fingers. Keep the wrist straight in line with the arm.', dur: 0.9, hold: 3.0, cam: { at: [-0.02, 1.12, 0.45], d: 0.6, az: 15, el: 12 },
        A: { pose: 'fistShow', face: 180 }, marks: [lab('Thumb over the fingers, never inside', -0.02, 1.32, 0.45, 0.06)] },
      { cap: 'Zhang: the palm', txt: 'Fingers together and stretched, thumb bent and tucked in. The hard part you use to push is the heel of the palm.', dur: 0.9, hold: 3.0, cam: { at: [-0.02, 1.12, 0.45], d: 0.6, az: 15, el: 12 },
        A: { pose: 'palmShow' }, marks: [lab('Fingers together, thumb tucked', -0.02, 1.32, 0.45, 0.06)] },
      { cap: 'Gou: the hook', txt: 'Bring all five fingertips together like a bird\'s beak and bend the wrist so the fingertips point down. Used for pulling and for tiger and crane moves.', dur: 0.9, hold: 3.0, cam: { at: [-0.06, 0.93, 0.48], d: 0.6, az: 15, el: 12 },
        A: { pose: 'hookShow' }, marks: [lab('Wrist bent, fingertips together', -0.02, 1.32, 0.45, 0.06)] },
      { cap: 'Never squeeze everything', txt: 'Keep the hand loose until the end of a move, then tighten. A loose arm is fast; a stiff arm is slow and tires you.', dur: 0.8, hold: 2.4, cam: FRONT(3.6),
        A: { pose: 'attention' } },
    ],
  },

  // ------------------------------------------------------------------ HORSE STANCE
  {
    id: 'horse', title: 'Ma bu: horse stance', cam: FRONT(3.4),
    blurb: 'Feet two shoulder-widths apart, toes forward, knees over the toes, back straight.',
    actors: pick('A'), init: { A: st('attention', 'R', 0.34, 0, 180) },
    steps: [
      { cap: 'Step 1: start with feet together', txt: 'Stand tall at attention. Right foot is blue, left foot is orange.', dur: 0.8, hold: 2.0, cam: FRONT(3.4),
        A: st('attention', 'R', 0.34, 0, 180), feet: ['A'], feetNum: { A: { R: 'R', L: 'L' } } },
      { cap: 'Step 2: slide the left foot out', txt: 'Lift the LEFT heel, then toes, and slide the LEFT foot sideways. Keep both toes pointing forward.', foot: { f: 'L', n: 1, say: 'slides out to the side' }, dur: 1.0, hold: 2.4, cam: FRONT(3.4),
        A: st(['horseHigh'], 'R', 0.34, 0, 180), feet: ['A'] },
      { cap: 'Step 3: set the feet wide and parallel', txt: 'The LEFT foot and the RIGHT foot are about two shoulder-widths apart (about the length of your leg), parallel like train tracks. Do not turn the toes out.', foot: [{ f: 'L', say: 'toes forward', still: true }, { f: 'R', say: 'toes forward', still: true }], dur: 0.8, hold: 2.6, cam: cam(3.4, 160, 14),
        A: st('horseHigh', 'R', 0.34, 0, 180), feet: ['A'], marks: [{ t: 'arrow', pts: [[-0.34, 0.15], [0.34, 0.15]], c: C.blue, w: 0.05, label: 'about 2 shoulder-widths', ly: 0.3 }] },
      { cap: 'Step 4: bend the knees', txt: 'Sit down like on a low chair. Push the knees out over the toes. A kid starts high, with thighs slanting down, and gets lower over weeks.', dur: 1.2, hold: 3.0, cam: FRONT(3.2),
        A: { ...st('horse', 'R', 0.38, 0, 180) }, feet: ['A'], knees: ['A'], kneeLabel: 'Knee over toes' },
      { cap: 'Side view: back straight, bottom tucked', txt: 'From the side, the chest is up, the head over the hips, and the bottom does not stick out. Thighs slant down, not past the toes.', dur: 0.8, hold: 3.0, cam: SIDE(3.2),
        A: { ...st('horse', 'R', 0.38, 0, 180) }, knees: ['A'], kneeLabel: 'Knee does not pass the toes' },
      { cap: 'Top view: parallel feet, level hips', txt: 'From above, check: both feet point forward, knees line up above the toes, and hips are square to the front.', dur: 0.8, hold: 3.0, cam: cam(3.4, 25, 45),
        A: { ...st('horse', 'R', 0.38, 0, 180) }, feet: ['A'], knees: ['A'] },
      { cap: 'Too high or too low?', txt: 'Hold 10 seconds at first. If the knees hurt or turn in, stand a little higher. Never go deeper than the knees can stay over the toes.', dur: 1.0, hold: 3.0, cam: FRONT(3.2),
        A: { ...st('horseDeep', 'R', 0.4, 0, 180) }, feet: ['A'], marks: [lab('Deeper only when strong and pain-free', 0, 1.7, 0, 0.34)] },
    ],
  },

  // ------------------------------------------------------------------ BOW STANCE
  {
    id: 'bow', title: 'Gong bu: bow stance', cam: SIDE(3.6),
    blurb: 'A long step forward: front knee bent over the ankle, back leg straight, both feet flat.',
    actors: pick('A'), init: { A: st('attention', 'R', 0.075, 0, 0) },
    steps: [
      { cap: 'Step 1: start in attention', txt: 'Feet together, fists at the waist. We will step with the LEFT foot, so it becomes the front foot.', dur: 0.8, hold: 2.0, cam: SIDE(3.6),
        A: st('attention', 'R', 0.075, 0, 0), feet: ['A'], feetNum: { A: { R: 'R', L: 'L' } } },
      { cap: 'Step 2: turn the right foot out a little', txt: 'Turn the toes of the RIGHT foot a little to the right, about 45 degrees. This helps the hip open.', foot: { f: 'R', n: 1, say: 'toes turn out a little', still: true }, dur: 0.8, hold: 1.8, cam: cam(3.0, 150, 32),
        A: { pose: ['attention', { rfy: -25 }] }, feet: ['A'] },
      { cap: 'Step 3: step the left foot forward', txt: 'Lift the LEFT foot and step straight ahead, as far as about three of your own foot lengths. The heel lands first, then the whole foot, toes forward.', foot: { f: 'L', n: 2, say: 'ahead, heel first', heel: true }, dur: 1.4, hold: 2.6, cam: cam(3.6, 120, 24),
        A: st('bowL', 'R', 0.075, 0, 0), feet: ['A'], feetNum: { A: { R: '2', L: '1' } } },
      { cap: 'Step 4: bend the front knee', txt: 'Bend the front (left) knee until it is above the ankle, about a right angle. The back leg stays straight with the foot flat. Hips face front.', dur: 0.9, hold: 3.0, cam: SIDE(3.6),
        A: st('bowL', 'R', 0.075, 0, 0), feet: ['A'], knees: ['A'], kneeLabel: 'Knee over ankle' },
      { cap: 'Front view: feet on two tracks', txt: 'The feet are not on one line like a tightrope. Keep a small gap between the tracks, about a fist or two, so you stay steady.', dur: 0.8, hold: 2.8, cam: FRONT(3.4),
        A: st('bowL', 'R', 0.075, 0, 180), feet: ['A'], knees: ['A'] },
      { cap: 'Top view: foot angles', txt: 'Front foot points straight ahead. Back foot is turned in about 40 degrees. Both feet are flat on the floor.', dur: 0.8, hold: 3.0, cam: cam(3.4, 150, 42),
        A: st('bowL', 'R', 0.075, 0, 0), feet: ['A'] },
      { cap: 'Switch sides', txt: 'To change to a right bow stance, bring the LEFT foot back, then step the RIGHT foot forward the same way. Practice both sides equally.', foot: [{ f: 'L', n: 1, say: 'comes back', u: 1 }, { f: 'R', n: 2, say: 'steps forward', heel: true }], dur: 2, hold: 2.6, cam: SIDE(3.8),
        A: st('bowR', 'L', -0.075, 0, 0), feet: ['A'], knees: ['A'] },
    ],
  },

  // ------------------------------------------------------------------ EMPTY / DROP / CROSS
  {
    id: 'stances2', title: 'Xu bu, pu bu and xie bu', cam: SIDE(3.6),
    blurb: 'Empty stance, drop stance and the crossed stance: three low stances with all the weight placed on purpose.',
    actors: pick('A'), init: { A: st('attention', 'R', 0.075, 0, 0) },
    steps: [
      { cap: 'Xu bu: the empty stance', txt: 'Sit back on the RIGHT foot, knee bent over the toes. The LEFT foot rests lightly in front on the toes, with the knee slightly bent. About 90 percent of the weight is on the back leg.', foot: [{ f: 'R', say: 'takes the weight', still: true }, { f: 'L', say: 'light, on the toes' }], dur: 1.2, hold: 3.2, cam: SIDE(3.4),
        A: st('emptyL', 'R', 0.075, 0, 0), feet: ['A'], knees: ['A'], kneeLabel: 'Weight on this leg' },
      { cap: 'Xu bu from above', txt: 'The back foot turns out about 40 degrees. The front foot points forward and stays light. Keep the chest up, eyes forward.', dur: 0.8, hold: 2.8, cam: cam(3.2, 140, 38),
        A: st('emptyL', 'R', 0.075, 0, 0), feet: ['A'], feetAll: true },
      { cap: 'Pu bu: the drop stance', txt: 'Sit deep on the right leg, knee over the toes. Stretch the left leg out straight to the side, with that foot flat. Start high; do not drop below what is comfortable.', dur: 1.3, hold: 3.2, cam: FRONT(3.4),
        A: st('dropL', 'R', 0.075, 0, 180), feet: ['A'], knees: ['A'] },
      { cap: 'Pu bu: check the body', txt: 'Chest up, back flat, both feet flat on the floor. If the heel lifts or the back round, stand higher. Never force it; flexibility comes slowly.', dur: 0.8, hold: 3.0, cam: SIDE(3.4),
        A: st('dropL', 'R', 0.075, 0, 180), feet: ['A'] },
      { cap: 'Xie bu: the crossed stance', txt: 'Bend both knees and cross the back leg behind the front leg, sitting low with the back knee close to the front leg. Eyes look over the front shoulder.', dur: 1.3, hold: 3.2, cam: FRONT(3.4),
        A: st('crossL', 'R', 0.075, 0, 180), feet: ['A'], knees: ['A'] },
      { cap: 'Coming back up', txt: 'Always rise slowly with your hands on your knees or waist, and shake your legs out. A kid should feel stretched, never pain in the knees.', dur: 1.0, hold: 2.4, cam: FRONT(3.2),
        A: st('attention', 'R', 0.075, 0, 180), feet: ['A'] },
    ],
  },

  // ------------------------------------------------------------------ PUNCH
  {
    id: 'punch', title: 'Chong quan: the straight punch', cam: SIDE(3.2),
    blurb: 'From horse stance: fist at the waist, drive the other fist straight out, twist it flat, pull back.',
    actors: pick('A'), init: { A: st('chamberFists', 'R', 0.38, 0, 0) },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: 'A', d: 3.2, az: 130, el: 7 }, trace: 'rHand', pathFrom: 1, pathTo: 1, steps: [
      { of: 'init', dur: 0.5, hold: 0.4, say: 'Fists at the waist' },
      { of: 1, dur: 0.18, hold: 0.4, say: 'Right fist out' },
      { of: 4, dur: 0.2, hold: 0.4, say: 'Left out, right home' },
      { of: 5, dur: 0.2, hold: 0.4, say: 'Right out, left home' },
      { of: 'init', dur: 0.4, hold: 0.5, say: 'Both home' },
    ] },
    steps: [
      { cap: 'Ready: horse stance, fists at the waist', txt: 'Fists sit on your hip bones with the palms up, elbows pointing back. Keep the shoulders relaxed and down.', dur: 0.8, hold: 2.2, cam: cam(3.2, 150, 8),
        A: st('chamberFists', 'R', 0.38, 0, 0), feet: ['A'], knees: ['A'] },
      { cap: 'Drive the right fist out', txt: 'Push the right fist straight forward along the middle line of your body. It twists as it goes, so at the end the palm faces down.', dur: 0.5, hold: 2.4, cam: SIDE(3.2),
        A: st('horsePunchR', 'R', 0.38, 0, 0), marks: [lab('Fist at chest height', -0.2, 1.5, -0.9, 0.34), { t: 'arrow', pts: [[0.1, -0.1], [0.1, -0.75]], c: C.out, y: 1.05, w: 0.05 }] },
      { cap: 'The left fist stays home', txt: 'While the right fist goes out, the left elbow pulls back and the left fist stays tight at the waist. Both hands work as a team.', dur: 0.4, hold: 2.4, cam: cam(3.2, 150, 8),
        A: st('horsePunchR', 'R', 0.38, 0, 0) },
      { cap: 'Do not lock the elbow', txt: 'Stop with the arm straight but the elbow soft, not snapped. The fist lands with the first two knuckles in line with the forearm.', dur: 0.4, hold: 2.4, cam: cam(2.8, 90, 6),
        A: st('horsePunchR', 'R', 0.38, 0, 0) },
      { cap: 'Pull back and switch', txt: 'Pull the right fist back to the waist and, at the same moment, punch with the left. Count out loud: one, two, three, four.', dur: 0.6, hold: 2.4, cam: cam(3.2, -150, 8),
        A: st('horsePunchL', 'R', 0.38, 0, 0) },
      { cap: 'Keep the stance still', txt: 'Only the arms and a little of the chest move. The hips and feet stay steady and the knees stay over the toes.', dur: 0.6, hold: 2.4, cam: SIDE(3.2),
        A: st('horsePunchR', 'R', 0.38, 0, 0), feet: ['A'], knees: ['A'] },
    ],
  },

  // ------------------------------------------------------------------ PALM AND HOOK STRIKES
  {
    id: 'palm', title: 'Palm strike and hook hand', cam: SIDE(3.2),
    blurb: 'Zhang (palm push) with the heel of the hand and gou (hook) with the wrist.',
    actors: pick('A'), init: { A: st('chamberFists', 'R', 0.38, 0, 0) },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: 'A', d: 3.2, az: 110, el: 7 }, trace: 'rHand', pathFrom: 1, pathTo: 1, steps: [
      { of: 'init', dur: 0.5, hold: 0.4, say: 'Hands at the waist' },
      { of: 1, dur: 0.22, hold: 0.4, say: 'Palm out, fingers up' },
      { of: 2, dur: 0.35, hold: 0.3, say: 'Back to the waist' },
    ] },
    steps: [
      { cap: 'Chamber the hands', txt: 'Start in horse stance with the fists at the waist.', dur: 0.8, hold: 1.8, cam: cam(3.2, 150, 8), A: st('chamberFists', 'R', 0.38, 0, 0) },
      { hand: { title: 'The heel of the palm hits', note: 'Fingers up and together', on: 'rHand', az: 205, el: -8, d: 0.5, at: [0, 0.035, 0], big: true, dots: [[-0.002, -0.01, -0.023]] }, cap: 'Palm strike (tui zhang)', txt: 'Open the right hand and push it forward, fingers up. The heel of the palm is the part that meets the target (the pad).', dur: 0.6, hold: 2.8, cam: SIDE(3.2),
        A: st('palmStrikeR', 'R', 0.38, 0, 0), marks: [lab('Heel of the palm leads', -0.4, 1.55, -0.7, 0.34)] },
      { cap: 'Back to the waist', txt: 'Pull it back and close it into a fist. Always finish on a clear, still shape.', dur: 0.6, hold: 1.8, cam: cam(3.2, 150, 8), A: st('chamberFists', 'R', 0.38, 0, 0) },
      { hand: { title: 'Five fingertips together', note: 'Wrist bent, like a beak', on: 'rHand', az: 110, el: 10, big: true }, cap: 'Hook hand (gou shou)', txt: 'Pinch the five fingertips together, bend the wrist and sweep the arm out to the side as if hooking a branch toward you.', dur: 0.7, hold: 2.8, cam: cam(3.0, 110, 8),
        A: st('hookRhorse', 'R', 0.38, 0, 0), marks: [lab('Fingertips together, wrist bent', 0.5, 1.5, -0.5, 0.32)] },
      { cap: 'Soft and quick', txt: 'These are practice moves in the air or on a pad held by a parent. Never strike a person, a wall or a hard object.', dur: 0.8, hold: 2.4, cam: SIDE(3.2), A: st('chamberFists', 'R', 0.38, 0, 0) },
    ],
  },

  // ------------------------------------------------------------------ BLOCKS
  {
    id: 'blocks', title: 'Three basic blocks', cam: FRONT(3.4),
    blurb: 'A high block (rising), a low block (sweeping down) and a side block (outer). The arm meets the strike with the forearm.',
    actors: pick('A'), init: { A: st('chamberFists', 'R', 0.38, 0, 180) },
    steps: [
      { cap: 'Ready in horse stance', txt: 'Fists at the waist. Blocks use the strong, flat part of the forearm, never the hand or the wrist bone.', dur: 0.8, hold: 1.8, cam: FRONT(3.4), A: st('chamberFists', 'R', 0.38, 0, 180) },
      { cap: 'High block (shang dang)', txt: 'The right forearm swings up and turns so the thumb side is down, stopping above the forehead, a fist away. The arm makes a roof over the head.', dur: 0.6, hold: 3.0, cam: FRONT(3.6),
        A: st('blockHighR', 'R', 0.38, 0, 180), marks: [lab('Forearm above the forehead', 0, 1.95, -0.5, 0.34)] },
      { cap: 'Low block (xia dang)', txt: 'Swing the fist down across the front of the body to just above the knee, forearm flat and fist pointing out to the side.', dur: 0.6, hold: 3.0, cam: FRONT(3.4),
        A: st('blockLowR', 'R', 0.38, 0, 180), marks: [lab('Forearm covers the belly and legs', 0, 1.3, -0.5, 0.32)] },
      { cap: 'Side block (wai dang)', txt: 'Bring the forearm across from the side toward the middle, elbow bent about a right angle, fist at shoulder height.', dur: 0.6, hold: 3.0, cam: cam(3.4, 20, 8),
        A: st('blockSideR', 'R', 0.38, 0, 180) },
      { cap: 'Block then punch', txt: 'A block is only half a move. After the block, the other fist answers with a straight punch to a pad held by your parent.', dur: 0.8, hold: 2.6, cam: SIDE(3.2),
        A: st('horsePunchL', 'R', 0.38, 0, 0) },
    ],
  },

  // ------------------------------------------------------------------ FRONT KICK
  {
    id: 'kick-front', title: 'Zheng ti tui: the front kick', cam: SIDE(3.4),
    blurb: 'Knee up, straight leg to the hip height, toes pulled back, foot back, land softly. Kids kick low to the belly or hip.',
    actors: pick('A'), init: { A: st('readyHands', 'L', -0.1, 0, 0) },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: 'A', d: 3.6, az: 90, el: 7 }, trace: 'rFoot', pathFrom: 1, pathTo: 2, steps: [
      { of: 'init', dur: 0.5, hold: 0.3, say: 'Stand tall' },
      { of: 1, dur: 0.34, hold: 0.05, say: 'Knee up' },
      { of: 2, dur: 0.16, hold: 0.06, say: 'Snap out' },
      { of: 3, dur: 0.22, hold: 0.05, say: 'Pull it back' },
      { of: 4, dur: 0.45, hold: 0.8, say: 'Step down in front' },
    ] },
    steps: [
      { cap: 'Step 1: stand on the left leg', txt: 'Guard up. Put your weight on the LEFT foot, flat on the floor, with the left knee soft. This foot stays planted.', foot: { f: 'L', say: 'standing foot, flat', still: true }, dur: 0.8, hold: 2.4, cam: SIDE(3.4),
        A: st('readyHands', 'L', -0.1, 0, 0), feet: ['A'], feetLabel: false },
      { cap: 'Step 2: lift the knee (chamber)', txt: 'The LEFT foot stays planted. Bring the right knee up in front of you, foot hanging relaxed under the knee. Keep your back straight and head up.', foot: { f: 'L', say: 'stays planted', still: true }, dur: 0.8, hold: 2.6, cam: SIDE(3.4),
        A: st('frontChamber', 'L', -0.1, 0, 0), feet: ['A'], marks: [lab('Knee first, foot second', 0.55, 1.0, 0, 0.32)] },
      { cap: 'Step 3: snap the foot out', txt: 'Straighten the knee quickly so the foot flicks forward. Pull the toes back and hit with the ball of the foot. The kick goes only to hip height.', dur: 0.35, hold: 2.8, cam: SIDE(3.4),
        A: st('frontKick', 'L', -0.1, 0, 0), marks: [{ t: 'arrow', pts: [[0.0, -0.2], [0.0, -0.75]], c: C.out, y: 0.95, w: 0.05 }, lab('Toes up, ball of the foot', 0.55, 1.0, -0.5, 0.32)] },
      { cap: 'Step 4: pull the leg back', txt: 'Do not drop the leg. Bend the knee and pull it back to the chamber, as fast as it went out.', dur: 0.4, hold: 2.0, cam: SIDE(3.4),
        A: st('frontChamber', 'L', -0.1, 0, 0) },
      { cap: 'Step 5: step down in front', txt: 'Place the RIGHT foot down on a new spot in front. Land on the ball of the foot then the whole foot, knees soft, in bow stance.', foot: { f: 'R', n: 1, say: 'down in front' }, dur: 0.8, hold: 2.8, cam: SIDE(3.6),
        A: st('bowR', 'L', -0.1, 0, 0), feet: ['A'], knees: ['A'] },
      { cap: 'Balance tip', txt: 'If you wobble, point the standing foot straight ahead, look at one spot in front and keep your hands up. Hold a wall or your parent\'s hand at first.', dur: 0.8, hold: 2.4, cam: FRONT(3.2),
        A: st('frontChamber', 'L', -0.1, 0, 180) },
    ],
  },

  // ------------------------------------------------------------------ OTHER KICKS
  {
    id: 'kick-other', title: 'Heel thrust and side kick (older kids)', cam: SIDE(3.6),
    blurb: 'Deng tui pushes with the heel, ce chuai (side kick) with the blade of the foot. Low targets only. Check your club for what your child should learn.',
    actors: pick('A'), init: { A: st('readyHands', 'L', -0.1, 0, 0) },
    steps: [
      { cap: 'Deng tui: heel thrust', txt: 'Same chamber as the front kick, but the foot is flexed hard (toes pulled right back) and the heel pushes out to the belly height of a pad.', dur: 0.5, hold: 3.0, cam: SIDE(3.4),
        A: st('dengKick', 'L', -0.1, 0, 0), marks: [lab('Toes up, heel pushes', 0.6, 1.0, -0.5, 0.32)] },
      { cap: 'Side kick: turn side-on', txt: 'Turn so your left side faces the target. Chamber the right knee up with the foot near the left knee.', dur: 0.8, hold: 2.6, cam: cam(3.6, 270, 8),
        A: { ...st('sideChamber', 'L', -0.1, 0, 90) }, feet: ['A'] },
      { cap: 'Side kick: push out sideways', txt: 'Lean the body away a little and push the right foot out to the side, the sole facing the target and the heel leading. Look at the target over your shoulder.', dur: 0.4, hold: 3.0, cam: cam(3.6, 270, 8),
        A: { ...st('sideKick', 'L', -0.1, 0, 90) }, marks: [lab('Blade of the foot / heel leads', 0.4, 0.9, -0.7, 0.32)] },
      { cap: 'Same from the front', txt: 'From the front you see the body leaning away and the leg level with the hip, not above. A kid does not need a high kick.', dur: 0.6, hold: 2.6, cam: cam(3.6, 0, 8),
        A: { ...st('sideKick', 'L', -0.1, 0, 90) } },
      { cap: 'Set down and reset', txt: 'Bend the knee back to the chamber, then place the foot back in a horse stance. Land softly, knees bent.', dur: 0.8, hold: 2.4, cam: FRONT(3.4),
        A: { ...st('horse', 'L', -0.38, 0, 90) }, feet: ['A'] },
    ],
  },

  // ------------------------------------------------------------------ BALANCE AND JUMPS
  {
    id: 'balance', title: 'Balance, small jumps and soft landings', cam: SIDE(4.2),
    blurb: 'Du li (one-leg balance) and a small straight jump with both feet. No flips and no tumbling.',
    actors: pick('A'), init: { A: st('attention', 'R', 0.075, 0, 0) },
    steps: [
      { cap: 'Find a spot to look at', txt: 'Stand tall and pick a spot on the wall at eye height. Eyes on the spot helps balance more than anything else.', dur: 0.8, hold: 2.2, cam: FRONT(3.8), A: st('readyHands', 'L', -0.075, 0, 180) },
      { cap: 'Du li: the one-leg stand', txt: 'Shift your weight onto the LEFT foot, lift the right knee up in front, toes pointing down. The right hand goes up, the left hand makes a hook.', foot: { f: 'L', say: 'standing foot', still: true }, dur: 1.0, hold: 3.0, cam: SIDE(4.0),
        A: st('crane', 'L', -0.075, 0, 0), feet: ['A'], marks: [lab('Count to 5, then switch legs', 0.6, 1.9, 0, 0.34)] },
      { cap: 'Simple knee-up balance', txt: 'Easier version: hands at the waist, knee lifted to the hip height, hold for 5 seconds without hopping.', dur: 0.8, hold: 2.4, A: st('kneeUp', 'L', -0.075, 0, 0) },
      { cap: 'Small jump: bend and load', txt: 'Bend the knees and swing the arms back. Keep the heels down and the knees over the toes.', dur: 0.7, hold: 1.8, cam: SIDE(4.2),
        A: st('crouchLoad', 'R', 0.15, 0, 0), feet: ['A'] },
      { cap: 'Jump straight up', txt: 'Push through the whole foot and reach up with the arms. Jump only as high as feels comfortable on a flat, non-slip surface.', hold: 1.2,
        A: { ...st('landSoft', 'R', 0.2, 0, 0), jump: { h: 0.2, load: 'crouchLoad', hit: 'jumpUp', pose: 'landSoft', loadTime: 0.2 } } },
      { cap: 'Land like a spring', txt: 'Land on the balls of the feet then the whole foot, knees bent over the toes, hips back. Stay still for a count of two.', dur: 0.5, hold: 3.0,
        A: st('landSoft', 'R', 0.2, 0, 0), feet: ['A'], knees: ['A'], kneeLabel: 'Knees bend to absorb' },
      { cap: '✗ Not like this: stiff legs', txt: 'Straight knees and flat feet send the thump into the knees and the back. If it is loud, jump lower.', bad: true, hold: 1.8, cam: SIDE(4.2),
        A: { ...st('attention', 'R', 0.075, 0, 0), jump: { h: 0.15, air: 'jumpUp', stiff: true } } },
    ],
  },

  // ------------------------------------------------------------------ TAOLU
  {
    id: 'taolu', title: 'A basic form (taolu) with footprints', persist: true, feetLabel: false, cam: { at: [0.8, 0, 1.2], d: 5.8, az: 0, el: 88 },
    blurb: 'Eight moves walked around the mat: salute, horse, punches, bow stance, block, kick, turn, finish. Numbered footprints show where each foot goes.',
    actors: pick('A'), init: { A: st('attention', 'R', 1.5, 1.5, 0) },
    steps: [
      { cap: 'Start: salute at the end of the mat', txt: 'Stand at the bottom of the mat, facing the front. Salute (bao quan li), then drop your hands to the waist.', dur: 0.8, hold: 2.2,
        A: st('salute', 'R', 1.5, 1.5, 0), feet: ['A'], marks: [{ t: 'circle', x: 0, z: -0.4, r: 0.35, c: C.gold }] },
      { cap: 'Move 1: step left into horse stance', txt: 'Step 1: left foot out to the side. Step 2: right foot follows to make a wide stance. Sit, knees over toes, fists at the waist.', dur: 1.2, hold: 2.6,
        A: st('horse', 'R', 1.5, 1.5, 0), feet: ['A'], feetNum: { A: { R: '2', L: '1' } } },
      { cap: 'Move 2: three punches', txt: 'Punch right, left, right (one, two, three), keeping the horse stance still. Shout the count on the third punch.', dur: 1.4, hold: 2.6,
        A: st('horsePunchR', 'R', 1.5, 1.5, 0), feet: ['A'] },
      { cap: 'Move 3: turn into a left bow stance', txt: 'Step 3: turn left and step the left foot forward. Step 4: bend the front knee into a bow stance. Left hand blocks low, right fist at the waist.', dur: 1.4, hold: 2.8,
        A: st('bowL', 'R', 1.5, 1.5, 90), feet: ['A'], feetNum: { A: { R: '4', L: '3' } }, marks: [{ t: 'arrow', pts: [[1.5, 1.2], [0.4, 1.2]], c: C.good, y: 0.03, w: 0.06 }] },
      { cap: 'Move 4: punch in bow stance', txt: 'Drive the right fist straight forward in the bow stance. Keep the back leg straight and the back foot flat.', dur: 0.8, hold: 2.4,
        A: st('bowLpunch', 'R', 1.5, 1.5, 90), feet: ['A'] },
      { cap: 'Move 5: front kick then step down', txt: 'Step 5: shift to the left leg and kick the right knee up and out low (belly height). Step 6: step the right foot down into a bow stance.', dur: 1.4, hold: 2.8,
        A: st('frontKick', 'L', 0.55, 1.5, 90), feet: ['A'] },
      { cap: 'Move 6: step into bow stance on the right', txt: 'Step 6: set the right foot down and bend the right knee. Left fist at the waist, right hand reaching out in a palm push.', dur: 1.4, hold: 2.8,
        A: st('bowR', 'L', 0.55, 1.5, 90), feet: ['A'], feetNum: { A: { R: '6', L: '5' } } },
      { cap: 'Move 7: turn around to face the start', txt: 'Pivot on the feet a half turn. Step 7: turn to the left (look over the shoulder first) and step into a horse stance facing the other end.', dur: 1.4, hold: 2.8,
        A: st('horse', 'R', 0.05, 1.5, -90), feet: ['A'], feetNum: { A: { R: '8', L: '7' } } },
      { cap: 'Finish: close the feet and salute', txt: 'Bring the feet together, stand tall, and salute again to show respect for the form and the mat.', dur: 1.0, hold: 3.0,
        A: st('salute', 'R', 0.05, 1.5, 180), feet: ['A'] },
    ],
  },

  // ------------------------------------------------------------------ PAD WORK
  {
    id: 'pads', title: 'Pad work with a parent', cam: { at: [0, 0.9, 0.4], d: 4.4, az: 90, el: 8 },
    blurb: 'The parent holds two pads, the child punches and palm-strikes with control. Hands only, at the pad, never at the face.',
    actors: { A: ACT.A, P: withHold('pads') }, init: { A: st('chamberFists', 'R', 0.38, 0.9, 0), P: { x: 0, z: -0.15, face: 180, pose: 'holdPads' } },
    steps: [
      { cap: 'Set up the distance', txt: 'Parent stands about one arm\'s length plus a fist from the child. The child\'s punch should reach the pad with the arm nearly straight, not stretched.', dur: 0.9, hold: 3.0,
        A: st('chamberFists', 'R', 0.38, 0.9, 0), P: { x: 0, z: -0.15, face: 180, pose: 'holdPads' }, marks: [{ t: 'arrow', pts: [[0.7, 0.55], [0.7, -0.05]], c: C.gold, y: 0.03, w: 0.05, label: 'about 1 arm + fist', ly: 0.4 }] },
      { cap: 'Parent: pads at chest height', txt: 'Hold the pads in front of your shoulders, faces pointing at the child, palms behind the pads, elbows bent. Keep your wrists firm and your feet apart.', dur: 0.7, hold: 3.0, cam: { at: [0, 1.05, 0.3], d: 4.2, az: 30, el: 8 },
        P: { x: 0, z: -0.15, face: 180, pose: 'holdPads' } },
      { cap: 'Child: right punch', txt: 'Punch the right pad with a straight fist. Stop the moment you touch. The parent says "pad!" or shows the pad so the child knows where to aim.', dur: 0.45, hold: 2.6,
        A: st('horsePunchR', 'R', 0.38, 0.9, 0), P: { pose: 'holdPads' } },
      { cap: 'Child: left punch', txt: 'Pull the right fist home first, then punch the left pad. Keep going, one two, one two, slowly and cleanly.', dur: 0.45, hold: 2.6,
        A: st('horsePunchL', 'R', 0.38, 0.9, 0) },
      { cap: 'Parent calls the colour or number', txt: 'To train listening, the parent raises one pad at a time. Left pad up means the child strikes left. This is a game, not a power contest.', dur: 0.8, hold: 2.6, cam: { at: [0, 1.0, 0.3], d: 4.6, az: 0, el: 10 },
        A: st('palmStrikeR', 'R', 0.38, 0.9, 0), P: { pose: 'holdPads' } },
      { cap: 'Safety: pads only, never the face', txt: 'The pads are the only target. Stop if the child is tired, if a wrist hurts, or if anyone loses control. Parents lower the pads if the child steps in too close.', dur: 0.8, hold: 3.0,
        A: st('chamberFists', 'R', 0.38, 0.9, 0), P: { pose: 'holdPads' } },
    ],
  },

  // ------------------------------------------------------------------ SHIELD KICK
  {
    id: 'shield', title: 'Kick shield with a parent', cam: { at: [0, 0.85, 0.4], d: 4.4, az: 90, el: 8 },
    blurb: 'The parent holds a kick shield low, the child kicks it with control. Start with stepping and light touch.',
    actors: { A: ACT.A, P: withHold('shield') }, init: { A: st('readyHands', 'L', -0.1, 0.95, 0), P: { x: 0, z: -0.15, face: 180, pose: 'holdShield' } },
    steps: [
      { cap: 'Parent: hold the shield low and firm', txt: 'Hold the shield against your stomach with both hands and your feet apart, one foot back, knees soft. The face of the shield points at the child.', dur: 0.9, hold: 3.0,
        A: st('readyHands', 'L', -0.1, 0.95, 0), P: { x: 0, z: -0.15, face: 180, pose: 'holdShield' } },
      { cap: 'Child: front kick at the shield', txt: 'Lift the knee, snap the foot out and touch the shield with the ball of the foot. The shield is held at belly height, not the head.', dur: 0.4, hold: 3.0,
        A: st('frontKick', 'L', -0.1, 0.95, 0), P: { pose: 'holdShield' } },
      { cap: 'Child: pull back and reset', txt: 'Bring the leg back to the chamber and step down. The parent says "good, and again". Ten slow kicks beat three wild ones.', dur: 0.8, hold: 2.4,
        A: st('bowR', 'L', -0.1, 0.95, 0), P: { pose: 'holdShield' }, feet: ['A'] },
      { cap: 'Parent: keep your body safe', txt: 'Bend the knees, keep your back straight and lean slightly into the shield as the foot arrives. If the shield slips, stop and reset.', dur: 0.8, hold: 2.8, cam: { at: [0, 1.0, 0.3], d: 4.2, az: 50, el: 8 },
        P: { pose: 'holdShield' } },
      { cap: 'Lower target for small kids', txt: 'Younger children kick a lower, closer target. Never ask a child to kick at the head, and never hold a shield above chest height for a young child.', dur: 0.8, hold: 3.0, cam: { at: [0, 0.9, 0.3], d: 5.2, az: 90, el: 8 },
        A: st('frontKick', 'L', -0.1, 0.95, 0), P: { pose: 'holdShield' } },
    ],
  },

  // ------------------------------------------------------------------ PARTNER TOUCH
  {
    id: 'partner', title: 'Light-touch partner drill', cam: { at: [0, 0.9, 0.15], d: 4.8, az: 90, el: 8 },
    blurb: 'No-contact drill: stop a fist-length short and name the move. Controlled, slow and with no head strikes.',
    actors: pick('A', 'B'), init: { A: st('readyHands', 'R', 0.1, 1.0, 0), B: st('readyHands', 'R', -0.1, -0.7, 180) },
    steps: [
      { cap: 'Face each other at arm\'s length plus a fist', txt: 'Two children (or a child and a parent) stand at a safe distance with a clear floor behind them. Salute first.', dur: 0.8, hold: 2.6,
        A: st('readyHands', 'R', 0.1, 1.0, 0), B: st('readyHands', 'R', -0.1, -0.7, 180), marks: [{ t: 'arrow', pts: [[0.8, 0.8], [0.8, -0.6]], c: C.gold, y: 0.03, w: 0.05, label: 'one step apart', ly: 0.4 }] },
      { cap: 'A moves, B watches and names it', txt: 'A does a slow punch to the chest height and STOPS a fist-length short. B says the name ("chong quan") and shows the block shape.', dur: 1.0, hold: 3.0,
        A: st('horsePunchR', 'R', 0.38, 1.0, 0), B: st('readyHands', 'R', -0.1, -0.7, 180) },
      { cap: 'B answers with the block', txt: 'B makes a clean block with the forearm, without touching. The pair keeps the speed slow like a movie in slow motion.', dur: 1.0, hold: 3.0,
        A: st('horsePunchR', 'R', 0.38, 1.0, 0), B: st(['blockSideR'], 'R', -0.38, -0.7, 180) },
      { cap: 'Swap roles', txt: 'After 5 moves, swap. Praise a stop on the mark; the best player is the one who is the most in control.', dur: 1.0, hold: 2.6,
        A: st(['blockSideR'], 'R', 0.38, 1.0, 0), B: st('horsePunchR', 'R', -0.38, -0.7, 180) },
      { cap: 'Rules for this drill', txt: 'No contact, no head strikes, no grabbing, no pushing, no throws. If anything touches hard, stop and check on each other. Real sparring needs a qualified instructor and gear.', dur: 0.8, hold: 3.5,
        A: st('salute', 'R', 0.1, 1.0, 0), B: st('salute', 'R', -0.1, -0.7, 180) },
    ],
  },

  // ------------------------------------------------------------------ BREATHING
  {
    id: 'breath', title: 'Breathing and focus', venue: 'courtyard', cam: FRONT(4.0),
    blurb: 'Calm the body before and after training: stand tall, breathe in slowly, breathe out slowly.',
    actors: pick('A'), init: { A: st('breath', 'R', 0.15, 0, 180) },
    steps: [
      { cap: 'Stand like a mountain', txt: 'Feet shoulder-width apart, knees soft, shoulders loose. Close your eyes or look at the floor in front.', dur: 0.8, hold: 2.4, A: st('breath', 'R', 0.15, 0, 180), feet: ['A'] },
      { cap: 'Breathe in through the nose', txt: 'Breathe in slowly for a count of 4. Float your hands up in front of you as if lifting a big ball. The belly rises first.', dur: 1.6, hold: 1.6, A: st('breathIn', 'R', 0.15, 0, 180), marks: [lab('In: 1, 2, 3, 4', 0, 1.9, 0, 0.36)] },
      { cap: 'Breathe out slowly', txt: 'Breathe out through the mouth for a count of 4 or 6 while the hands push down. Feel the shoulders drop.', dur: 1.6, hold: 1.6, A: st('breathOut', 'R', 0.15, 0, 180), marks: [lab('Out: 1, 2, 3, 4', 0, 1.9, 0, 0.36)] },
      { cap: 'Repeat 5 times', txt: 'Slow and smooth, with no strain. This also helps a child who is nervous before a test, or after a busy day.', dur: 1.0, hold: 2.4, A: st('breath', 'R', 0.15, 0, 180) },
      { cap: 'Focus game', txt: 'Stand on one leg and keep your eyes on a leaf or a mark. When the mind wanders, bring it back. That is the same skill as doing a form well.', dur: 1.0, hold: 3.0, cam: SIDE(4.2), A: st('kneeUp', 'L', -0.075, 0, 0) },
    ],
  },

  // ------------------------------------------------------------------ ANIMALS
  {
    id: 'animals', title: 'Tiger, crane and snake (animal play)', venue: 'courtyard', cam: FRONT(4.4),
    blurb: 'Animal games make stances fun: a tiger is low and strong, a crane stands calmly, a snake is low and smooth.',
    actors: pick('A'), init: { A: st('attention', 'R', 0.075, 0, 180) },
    steps: [
      { cap: 'Tiger: strong and low', txt: 'Bow stance, both hands like claws (fingers curled, palms forward). Push the claws forward slowly and growl quietly. Feel strong, not scary.', dur: 1.0, hold: 3.0, cam: SIDE(4.4),
        A: st('bowLpunch', 'R', 0.075, 0, 0), feet: ['A'], knees: ['A'] },
      { cap: 'Crane: calm and balanced', txt: 'Stand on one leg, the other knee lifted, one arm up like a beak or wing. Stay calm and still like a crane watching the water.', dur: 1.0, hold: 3.0, cam: SIDE(4.4),
        A: st('crane', 'L', -0.075, 0, 0), feet: ['A'] },
      { cap: 'Snake: low and smooth', txt: 'Sit into a low horse stance and move your arms in a smooth wavy line, one hand at a time. No sharp moves, just flowing.', dur: 1.0, hold: 3.0, cam: FRONT(4.2),
        A: st('horse', 'R', 0.38, 0, 180), feet: ['A'] },
      { cap: 'Monkey: light and quick', txt: 'Bounce lightly on the balls of the feet in a loose stance, hands up, eyes bright. Light feet teach quick footwork.', dur: 1.0, hold: 2.6, cam: FRONT(4.2),
        A: st('readyHands', 'R', 0.15, 0, 180) },
      { cap: 'Parents: let kids invent', txt: 'Ask "What animal is it?" after each move. Pretend play keeps kids interested and teaches control. Always come back to a calm salute at the end.', dur: 0.9, hold: 2.6,
        A: st('salute', 'R', 0.075, 0, 180) },
    ],
  },

  // ------------------------------------------------------------------ WARM UP
  {
    id: 'warmup', title: 'Warm-up moves', venue: 'courtyard', cam: FRONT(4.6),
    blurb: 'Each move at real speed, then slowly, then together with a counter. Always warm up before training.',
    actors: pick('A'), init: { A: st('stand', 'R', 0.075, 0, 180) },
    // `move` names a repeating move in moves.js. Tap "Keep repeating" on the picture to stay on one move.
    steps: [
      { cap: 'Jog on the spot', txt: 'Light, bouncy jogging for one minute. The aim is to raise the heart rate a little, not to get tired.', move: 'jog' },
      { cap: 'High knees', txt: 'Lift each knee to the height of the belly button. Swing the arms and land softly on the balls of the feet.', move: 'highKnees' },
      { cap: 'Arm circles', txt: 'Ten forward, then ten back. Keep the shoulders down.', move: 'armCircles' },
      { cap: 'Jumping jacks', txt: 'Jump the feet wide and the hands overhead, then back. Land on the balls of the feet with the knees soft.', move: 'jacks' },
      { cap: 'Body twists', txt: 'Arms out, turn the chest left and right slowly. Do not jerk, keep the hips steady.', move: 'twists' },
      { cap: 'Side bends', txt: 'Reach one arm over the head and lean to the side. Hold 5 seconds each way.', move: 'sideBends' },
      { cap: 'Finish with a few stance changes', txt: 'Step into a horse stance and back up, five times, slowly. The legs are now ready.', move: 'horseSteps' },
    ],
  },

  // ------------------------------------------------------------------ STRETCH
  {
    id: 'stretch', title: 'Cool-down and safe stretching', cam: FRONT(4.2),
    blurb: 'Gentle, held stretches after training. No bouncing and no forcing the splits.',
    actors: pick('A'), init: { A: st('stand', 'R', 0.075, 0, 180) },
    steps: [
      { cap: 'Slow walk and breathe', txt: 'Walk for a minute and let the heart rate come down. Breathe in for 4, out for 4.', dur: 0.8, hold: 2.2, A: { pose: 'breathOut' } },
      { cap: 'Reach for the toes', txt: 'Hinge forward from the hips with soft knees. Hold for 15 seconds. You should feel a gentle stretch, never pain.', move: 'toeTouch' },
      { cap: 'Lunge stretch', txt: 'Step into a long lunge, back knee near the floor, chest up. Hold 15 seconds each side.', move: 'hipLunge' },
      { cap: 'Thigh stretch', txt: 'Hold one foot behind you and pull it gently to the seat. Stand tall, knees together.', move: 'quad' },
      { cap: 'Seated reach', txt: 'Sit with the legs straight and reach forward. Hold, breathe and relax. Do not bounce.', dur: 1.0, hold: 2.8, cam: SIDE(4.6), A: { pose: 'sitReach', z: 0.3 } },
      { cap: 'About the splits', txt: 'Children can be very bendy, but a growing body can be hurt by forcing a stretch. Never push a child into the splits or sit on their back. Gentle and regular wins.', dur: 0.8, hold: 3.4, cam: FRONT(4.2), A: st('stand', 'R', 0.075, 0, 180) },
    ],
  },

  // ------------------------------------------------------------------ SPACE
  {
    id: 'space', title: 'Training in a small space', venue: 'room', cam: { at: [0, 0, 0], d: 7.4, az: 0, el: 62 },
    blurb: 'A living room, a terrace or a society hall: how much space, which moves to skip and how to keep it safe.',
    actors: { A: ACT.A, P: ACT.P }, init: { A: st('attention', 'R', 0.075, 0.4, 0), P: st('stand', 'R', -1.7, 1.4, -90) },
    steps: [
      { cap: 'Clear a mat-sized space', txt: 'About 2 m by 2.5 m of clear floor is enough for stances, hand moves and slow kicks. Move the table and sofa to the wall and remove anything on the floor.', dur: 0.9, hold: 3.0, cam: { at: [0, 0, 0], d: 7.4, az: 0, el: 62 },
        A: st('stand', 'R', 0.075, 0.4, 0), marks: [{ t: 'zone', x0: -1.1, z0: -1.3, x1: 1.1, z1: 1.3, c: C.good, o: 0.22, label: '2 m x 2.5 m', ls: 0.36 }] },
      { cap: 'Floor and shoes', txt: 'Use a mat or a rug that does not slip. Bare feet or socks with grips are fine indoors. No slippery tiles or wet floors, and no jumping if neighbours live below.', dur: 0.9, hold: 3.0,
        A: st('horse', 'R', 0.38, 0.4, 0), feet: ['A'] },
      { cap: 'Pick moves that fit', txt: 'Stances, forms in place, hand strikes in the air, balance and slow kicks all fit. Skip big jumps, spinning and any moves near furniture or low ceilings.', dur: 0.9, hold: 3.0, cam: { at: [0, 0.8, 0.6], d: 5.2, az: 40, el: 22 },
        A: st('bowLpunch', 'R', 0.075, 0.4, 0) },
      { cap: 'Parent and pads', txt: 'The parent holds a pad or cushion at chest height. Keep two steps of clear floor behind the parent and mind the head height under the lights.', dur: 0.9, hold: 3.0, cam: { at: [0, 0.9, 0.4], d: 5.6, az: 90, el: 12 },
        A: st('horsePunchR', 'R', 0.38, 0.55, 0), P: { x: 0, z: -0.45, face: 180, pose: 'holdPads' } },
      { cap: 'Terrace or society hall', txt: 'Outdoors check the floor for wet, sand or grit. In a society hall ask permission and avoid hours when others need the space. Keep a water bottle at the edge.', dur: 0.9, hold: 3.0,
        A: st('stand', 'R', 0.075, 0.4, 0), marks: [lab('Water nearby', 1.7, 0.7, 1.5, 0.34)] },
    ],
  },
];

export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
