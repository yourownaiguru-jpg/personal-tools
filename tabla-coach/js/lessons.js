// 3D lessons. A lesson is a list of steps; each step moves the actors (pose + hands), shows marks and plays sounds.
// Coordinates are metres in the child's frame: x to the child's right, y up from the mat, z BACK (the child faces -z, the tabla is at z = -0.33).
// A = the child (right-handed), P = the parent sitting beside. R / L = right / left hand. Finger numbers: 1 thumb, 2 index, 3 middle, 4 ring, 5 little.
// A step may carry: pose, hands/R/L (named hand states, e.g. 'Na:hover'), fingers (labels on fingertips), marks, cam, and play = {bols, unit, taal}.
import { headPoint, TABLA } from './tabla.js';

const kid = { label: 'You', shirt: '#f2a93b', pants: '#f4efe4', hair: '#2b1d14', scale: 0.9 };
const parent = { label: 'Parent', shirt: '#2f7f6a', pants: '#3a3f4a', hair: '#1a1410', skin: '#c58b5c', scale: 1.12, labelBg: 'rgba(47,127,106,.92)', ponytail: true, bindi: true };
const KID = { A: kid };
const BOTH = { A: kid, P: parent };
const P0 = { x: -1.15, z: 0.55, face: -58, pose: 'twistToKid', hands: 'lap' };

const C = { good: '#1fa64a', bad: '#e5484d', gold: '#f3b52c', pink: '#e0457b', blue: '#2b8fdc', white: '#ffffff' };
const D = TABLA.D, B = TABLA.B;
const dz = (part, label, o = {}) => ({ t: 'zone', drum: 'D', part, label, ...o });
const bz = (part, label, o = {}) => ({ t: 'zone', drum: 'B', part, label, ...o });

// a stroke lesson: ready, finger and place, the strike, the bounce, from above, and saying it
function stroke(o) {
  const { id, title, blurb, bol, S, hand, fingers, zone, deva, texts, bols, cams, extra = [] } = o;
  const top = hand === 'R' ? 'dayanOver' : 'bayanOver', side = hand === 'R' ? 'dayanSide' : 'bayanSide';
  const close = hand === 'R' ? 'dayan' : 'bayan';
  const drum = hand === 'R' ? 'D' : 'B';
  const pt = headPoint(drum, S.part, S.a, 0.006);
  return {
    id, title, blurb, cam: close, actors: KID, init: { A: { pose: 'sit', hands: 'knee' } },
    steps: [
      { cap: texts[0][0], txt: texts[0][1], dur: 1.4, hold: 2.4, cam: cams ? cams[0] : 'both', A: { pose: 'sit', hands: 'ready' }, marks: [{ ...zone, o: 0.6, label: o.zoneLabel }] },
      { cap: texts[1][0], txt: texts[1][1], dur: 1.0, hold: 2.6, cam: close, A: { [hand]: S.name + ':hover', fingers }, marks: [zone, { t: 'dot', drum, part: S.part, a: S.a, c: C.pink, label: o.dotLabel, ls: 0.022, ly: -0.03, lz: -0.05, r: 0.008 }] },
      { cap: texts[2][0], txt: texts[2][1], dur: 0.5, hold: 3.4, cam: close, A: { [hand]: S.name + ':contact', fingers }, marks: [zone, { t: 'dot', drum, part: S.part, a: S.a, c: C.pink, r: 0.008 }],
        play: { bols: bols || `${bol} - ${bol} - ${bol} - ${bol} -`, unit: 1.0, delay: 0.5 } },
      { cap: texts[3][0], txt: texts[3][1], dur: 0.5, hold: 3.6, cam: side, A: { [hand]: S.name + ':hover', fingers }, play: { bols: `${bol} ${bol} ${bol} ${bol}`, unit: 0.75, delay: 0.3 } },
      { cap: texts[4][0], txt: texts[4][1], dur: 0.8, hold: 3.4, cam: top, A: { [hand]: S.name + ':hover', fingers }, marks: [zone], play: { bols: `${bol} ${bol} ${bol} ${bol} ${bol} ${bol}`, unit: 0.6, delay: 0.3 } },
      ...extra,
      { cap: texts[5][0], txt: texts[5][1], dur: 0.8, hold: 2.4, cam: 'behind', A: { pose: 'sit', hands: 'ready' }, marks: [{ t: 'label', text: `${bol}  ${deva}`, x: 0, y: 0.78, z: -0.33, s: 0.065, bg: 'rgba(224,69,123,.95)' }] },
    ],
  };
}

export const LESSONS = [
  // ------------------------------------------------------------------ THE INSTRUMENT
  {
    id: 'meet', title: 'Meet the tabla', blurb: 'Two drums: the small dayan for the right hand and the big bayan for the left.',
    cam: 'both', actors: KID, init: { A: { pose: 'sit', hands: 'knee' } },
    steps: [
      { cap: 'Two drums, two hands', txt: 'The tabla is a pair. The small drum on the right is the dayan (played with the right hand). The big drum on the left is the bayan (left hand).', dur: 1.2, hold: 3.2, cam: 'room', A: { pose: 'sit', hands: 'knee' },
        marks: [{ t: 'label', text: 'Dayan: right hand', x: 0.3, y: 0.62, z: -0.33, s: 0.05, bg: 'rgba(43,143,220,.95)' }, { t: 'label', text: 'Bayan: left hand', x: -0.36, y: 0.64, z: -0.33, s: 0.05, bg: 'rgba(224,69,123,.95)' }] },
      { cap: 'The dayan: high and clear', txt: 'The dayan is wood and makes the singing, ringing sounds. It is tuned to a note. It has three parts on the top: syahi, maidan and kinar.', dur: 1.0, hold: 3.4, cam: 'dayanFar', A: { pose: 'sit', hands: 'knee' },
        marks: [dz('syahi', 'syahi', { c: '#ff3d71', o: 0.55, ly: 0.12 }), dz('maidan', 'maidan', { c: '#ffd23f', o: 0.5, lx: 0.255, ly: 0.12 }), dz('kinar', 'kinar', { c: '#3fb8ff', o: 0.55, lx: 0.07, ly: 0.12 })] },
      { cap: 'Syahi, maidan, kinar', txt: 'The black circle in the middle is the syahi. The plain skin around it is the maidan. The thin outer ring is the kinar (the edge). Each part gives a different sound.', dur: 0.8, hold: 3.4, cam: 'dayanTop', A: { pose: 'sit', hands: 'knee' },
        marks: [dz('syahi', 'syahi', { c: '#ff3d71', o: 0.6, ly: 0.1 }), dz('maidan', '', { c: '#ffd23f', o: 0.5 }), dz('kinar', '', { c: '#3fb8ff', o: 0.6 })] },
      { cap: 'The bayan: deep and round', txt: 'The bayan is a metal bowl. It gives the deep "gooon" bass sound. Its black syahi is off to one side, not in the middle.', dur: 1.0, hold: 3.4, cam: 'bayanFar', A: { pose: 'sit', hands: 'knee' },
        marks: [bz('syahi', 'syahi (off-centre)', { c: '#ff3d71', o: 0.6, ly: 0.14 }), bz('maidan', '', { c: '#ffd23f', o: 0.4 })] },
      { cap: 'Straps, blocks and rings', txt: 'The braided ring around the skin is the gajra. Straps hold the skin tight. On the dayan, small wooden blocks (gattha) are used to tune it. Each drum sits on a cloth ring (chutta).', dur: 1.0, hold: 3.6, cam: { at: [0, 0.18, -0.33], d: 0.85, az: 200, el: 12 }, A: { pose: 'sit', hands: 'knee' },
        marks: [{ t: 'label', text: 'gajra', x: 0.15, y: 0.31, z: -0.4, s: 0.036 }, { t: 'label', text: 'gattha (blocks)', x: 0.26, y: 0.16, z: -0.33, s: 0.036 }, { t: 'label', text: 'chutta (ring)', x: 0.15, y: 0.03, z: -0.2, s: 0.036 }, { t: 'label', text: 'straps', x: -0.27, y: 0.16, z: -0.33, s: 0.036 }] },
      { cap: 'Your hands go like this', txt: 'The dayan sits in front of your right hand and the bayan in front of your left. Their tops are about the height of your lap. Always keep the tops level.', dur: 1.0, hold: 2.8, cam: 'behind', A: { pose: 'sit', hands: 'ready' } },
    ],
  },
  // ------------------------------------------------------------------ POSTURE
  {
    id: 'sit', title: 'Sitting tall', blurb: 'Sit cross-legged on a mat with a straight back, relaxed shoulders and the drums at the right distance.',
    cam: 'posture', actors: BOTH, init: { A: { pose: 'sit', hands: 'knee' }, P: P0 },
    steps: [
      { cap: 'Sit on the mat, legs crossed', txt: 'Sit on a folded blanket or mat. Cross your legs comfortably, with your knees low. Sit on the soft part of the cushion so your hips are a little higher than your knees.', dur: 1.0, hold: 3.0, cam: 'posture', A: { pose: 'sitTall', hands: 'knee' } },
      { cap: 'Back straight, shoulders loose', txt: 'Imagine a string lifting the top of your head. Back long, shoulders low and relaxed, chin level. Do not push your chest out.', dur: 1.0, hold: 3.0, cam: 'posture', A: { pose: 'sit', hands: 'ready' },
        marks: [{ t: 'arrow', from: [0.0, 0.5, 0.0], to: [0.0, 0.98, 0.0], c: C.good, label: 'grow tall', ly: 0.05 }] },
      { cap: 'Distance: about one forearm', txt: 'The drums sit about one forearm away from your knees. Your elbows are relaxed, a little away from your body, and your wrists are level with your hands.', dur: 1.0, hold: 3.0, cam: 'side', A: { pose: 'sit', hands: 'ready' },
        marks: [{ t: 'arrow', from: [0.0, 0.2, -0.08], to: [0.0, 0.2, -0.3], c: C.gold, label: 'about 25 cm', ly: 0.05 }] },
      { cap: 'Not like this: round back', txt: 'A round back and a dropped head make the arms stiff and the sound dull. Gently sit tall again.', dur: 0.9, hold: 2.6, cam: 'posture', A: { pose: 'slouch', hands: 'ready' },
        marks: [{ t: 'label', text: 'Round back', x: 0.0, y: 1.05, z: -0.05, s: 0.055, bg: 'rgba(229,72,77,.95)' }] },
      { cap: 'Not like this: leaning to one side', txt: 'Leaning to one side tires you and makes one hand play weaker. Keep your weight in the middle of your seat.', dur: 0.9, hold: 2.6, cam: 'postureFront', A: { pose: 'tiltOver', hands: 'ready' },
        marks: [{ t: 'label', text: 'Leaning', x: 0.0, y: 1.08, z: 0.0, s: 0.055, bg: 'rgba(229,72,77,.95)' }] },
      { cap: 'If crossing legs hurts: sit on your heels', txt: 'Some children find this easier. Sit on your heels with a folded towel between your legs and heels. Take a break often. Never force a stiff knee or an aching ankle.', dur: 1.0, hold: 3.0, cam: 'posture', A: { pose: 'kneel', hands: 'ready' } },
      { cap: 'Parent: sit where you can see the hands', txt: 'Sit beside your child, a little in front, so you can see the hands and the drum tops. Sit tall too. Your child copies what you do, not what you say.', dur: 1.0, hold: 3.0, cam: 'parent', A: { pose: 'sit', hands: 'ready' }, P: { pose: 'twistToKid', hands: 'lap' } },
    ],
  },
  {
    id: 'hands', title: 'The relaxed hand', blurb: 'Soft, curved fingers and a loose wrist: the shape every stroke starts from.',
    cam: 'hands', actors: KID, init: { A: { pose: 'sit', hands: 'knee' } },
    steps: [
      { cap: 'Start from rest', txt: 'Rest your hands on your knees. Shake them loose like wet hands. A tight hand makes a hard, short sound.', dur: 1.0, hold: 2.6, cam: 'behind', A: { pose: 'sit', hands: 'knee' } },
      { cap: 'Not like this: stiff, straight fingers', txt: 'Straight, stiff fingers and a tight wrist make clumsy strokes and can make the wrist sore.', dur: 0.9, hold: 2.8, cam: 'dayan', A: { pose: 'sit', R: { rx: 0.19, ry: 0.33, rz: -0.26, rd: [0.15, -0.1, -1], rn: [0, -1, -0.15], r1: 0.0, r2: 0.0, r3: 0.0, r4: 0.0, r5: 0.0, rsp: 0.6, rel: 0.2 }, L: 'knee', fingers: ['R2', 'R3', 'R4', 'R5'] },
        marks: [{ t: 'label', text: 'Stiff', x: 0.15, y: 0.2, z: -0.42, s: 0.022, bg: 'rgba(229,72,77,.95)' }] },
      { cap: 'Soft, curved fingers', txt: 'Let the fingers curve a little, like holding a small ball. Thumb relaxed. The palm stays just above the edge of the drum that is close to you.', dur: 1.0, hold: 3.2, cam: 'dayan', A: { pose: 'sit', R: 'ready', L: 'knee', fingers: ['R1', 'R2', 'R3', 'R4', 'R5'] },
        marks: [{ t: 'label', text: 'Curved, relaxed', x: 0.15, y: 0.2, z: -0.42, s: 0.022, bg: 'rgba(31,166,74,.95)' }] },
      { cap: 'Finger names', txt: 'We count fingers 1 to 5: 1 thumb, 2 index, 3 middle, 4 ring, 5 little. Tabla players also say "first finger" for the index finger.', dur: 0.8, hold: 3.0, cam: 'hands', A: { pose: 'sit', R: 'ready', L: 'ready', fingers: ['R1', 'R2', 'R3', 'R4', 'R5', 'L1', 'L2', 'L3', 'L4', 'L5'] } },
      { cap: 'Both hands ready', txt: 'Your left hand rests over the bayan in the same soft way, with the heel of the palm on the skin near you. Now both hands are ready to play.', dur: 1.0, hold: 3.0, cam: 'both', A: { pose: 'sit', R: 'ready', L: 'ready' } },
      { cap: 'Warm up the wrists', txt: 'Before you play, open and close your hands 10 times, and make slow wrist circles. Shake them out. This takes one minute.', dur: 0.9, hold: 2.4, cam: 'behind', A: { pose: 'sit', R: 'fist', L: 'fist' } },
      { cap: '', txt: '', dur: 0.8, hold: 2.0, cam: 'behind', A: { pose: 'sit', R: 'open', L: 'open' } },
    ].filter((s) => s.cap),
  },
  // ------------------------------------------------------------------ THE STROKES
  stroke({
    id: 'na', title: 'Na (Ta): the index finger on the edge', blurb: 'A clear, singing note. The index finger strikes the kinar and lifts; the ring finger rests on the edge of the syahi.', bol: 'Na', deva: 'ना', S: { name: 'Na', part: 'kinar', a: -26 }, hand: 'R', fingers: ['R2', 'R4'],
    zone: { t: 'zone', drum: 'D', part: 'kinar', c: '#3fb8ff' }, zoneLabel: 'kinar', dotLabel: 'index finger here',
    texts: [
      ['Na hits the kinar', 'Na (also called Ta) is played on the kinar, the thin outer ring of the dayan. It is the sound you hear most.'],
      ['Index finger (2) strikes, ring (4) rests', 'Rest the ring finger (4) and the little finger (5) lightly on the edge of the black syahi and leave them there. Strike with the INDEX finger (2), out on the kinar. The middle finger (3) stays lifted.'],
      ['Strike and lift at once', 'Tap the kinar with the index finger. Do not push. Let it bounce off straight away so the skin can ring. The ring finger stays down, very lightly: that light touch is what makes the note clear.'],
      ['Side view: a small, quick tap', 'The hand turns a little around the resting ring finger. The index finger comes down from just above the skin and bounces straight up. No big swing from the elbow.'],
      ['From above: always the same spot', 'Aim the index finger at the same place on the kinar each time. Only the resting fingers touch the black syahi, at its edge.'],
      ['Say it first: "Na"', 'Before you play, say "Na" aloud with a clap on each word. If you can say it, your hands will follow. (ना)'],
    ] }),
  stroke({
    id: 'tin', title: 'Tin: index finger beside the syahi', blurb: 'A softer, rounder ring than Na. The index finger taps where the syahi meets the maidan while the ring finger rests lightly.', bol: 'Tin', deva: 'तिन', S: { name: 'Tin', part: 'border', a: -25 }, hand: 'R', fingers: ['R2', 'R4'],
    zone: { t: 'zone', drum: 'D', part: 'maidan', c: '#ffd23f' }, zoneLabel: 'maidan', dotLabel: 'index finger',
    texts: [
      ['Tin is played beside the syahi', 'Tin is played just where the black syahi meets the maidan, the plain skin around it. It rings too, but softer and rounder than Na.'],
      ['Index finger (2) taps, ring (4) rests', 'Tap with the INDEX finger (2) on the line between the syahi and the maidan. The ring finger (4) and little finger (5) lie lightly on the edge of the syahi, just as in Na. Some schools do it a little differently.'],
      ['Tap and lift', 'Tap lightly and let the index finger bounce off straight away, so the note can ring. The resting ring finger stays down. Keep the hand soft.'],
      ['Side view', 'The index finger does the work. The ring and little fingers keep their place, and the palm stays just above the drum, relaxed.'],
      ['From above', 'The tap is at the far left edge of the syahi, where black meets plain skin. For Na the same finger goes further out, to the kinar.'],
      ['Say it first: "Tin"', 'Say "Tin" in a light voice. Compare Na and Tin: Na is bright and sharp, Tin is softer and rounder. (तिन)'],
    ] }),
  stroke({
    id: 'tun', title: 'Tun: the deep ring on the syahi', blurb: 'The index finger taps the middle of the syahi and lifts. A deep, round note.', bol: 'Tun', deva: 'तून', S: { name: 'Tun', part: 'syahi', a: 0 }, hand: 'R', fingers: ['R2'],
    zone: { t: 'zone', drum: 'D', part: 'syahi', c: '#ff3d71' }, zoneLabel: 'syahi', dotLabel: 'index finger',
    texts: [
      ['Tun hits the syahi', 'Tun is played in the middle of the syahi, the black patch. It gives a deeper, rounder note than Na.'],
      ['Index finger (2) on the middle of the syahi', 'Use the index finger (2). ALL the other fingers stay up this time, even the ring finger: nothing rests on the skin.'],
      ['Tap and let it ring', 'Tap the centre of the syahi and lift the finger at once. Do not let it rest on the skin, or the note will be killed.'],
      ['Side view', 'The hand drops a little from the wrist and the finger bounces straight up again.'],
      ['From above', 'The tap lands in the very middle of the black circle.'],
      ['Say it first: "Tun"', 'Say "Tun" with a round, deep voice. (तून)'],
    ] }),
  stroke({
    id: 'te', title: 'Te (Ti): a closed tap', blurb: 'Middle and ring fingers press flat on the syahi and stay: a dry, closed sound.', bol: 'Te', deva: 'ते', S: { name: 'Te', part: 'syahi', a: 0 }, hand: 'R', fingers: ['R3', 'R4'],
    zone: { t: 'zone', drum: 'D', part: 'syahi', c: '#ff3d71' }, zoneLabel: 'syahi', dotLabel: 'middle and ring',
    texts: [
      ['Te is a closed sound', 'Te (also written Ti) is a short, dry tap. Unlike Na, the fingers stay on the skin, so the sound stops at once.'],
      ['Middle (3) and ring (4) fingers', 'Use the middle (3) and ring (4) fingers together, nearly flat. Land on the syahi. Keep your wrist soft.'],
      ['Tap and stay', 'Tap and leave the fingers on the skin. This "closes" the drum. Lift only to play the next stroke. In fast patterns the index finger plays the same closed tap by itself; that is often called Re or Ra.'],
      ['Side view', 'The hand drops from the wrist, the two fingers land together, and they stay down.'],
      ['From above', 'Both fingers land on the black syahi, close together.'],
      ['Say it first: "Te"', 'Say a short, dry "Te". Notice how it sounds different from "Na". (ते)'],
    ] }),
  stroke({
    id: 'ge', title: 'Ge (Ghe): the bayan bass', blurb: 'Middle and ring fingers tap the bayan beyond the syahi while the heel of the palm rests on the skin. A deep note that bends up.', bol: 'Ge', deva: 'गे', S: { name: 'Ge', part: 'far', a: 0 }, hand: 'L', fingers: ['L3', 'L4'],
    zone: { t: 'zone', drum: 'B', part: 'maidan', c: '#ffd23f' }, zoneLabel: 'maidan', dotLabel: 'middle and ring',
    texts: [
      ['Ge: the deep sound', 'Ge (also written Ghe) is the deep "gooon" of the bayan. Your left hand makes it.'],
      ['Middle (3) and ring (4) fingers', 'The heel of the palm rests on the wide part of the skin near you. The fingers arch over the black syahi, and the tips of the middle (3) and ring (4) fingers land on the narrow strip beyond it. Some schools use the index (2) and middle (3) fingers.'],
      ['Tap, then lift the fingers', 'Tap with the two fingers and lift them straight away so the bass can ring. The heel of the palm stays on the skin. Press the heel a little to make the sound bend up. Do not worry about the bend at first.'],
      ['Side view', 'The fingers lift and drop from the knuckles, arched like a little bridge over the syahi. The heel of the palm never leaves the skin.'],
      ['From above', 'The fingertips land on the maidan just beyond the black syahi, not on it.'],
      ['Say it first: "Ge"', 'Say a deep, round "Ge", like humming from the tummy. (गे)'],
    ] }),
  stroke({
    id: 'ke', title: 'Ke (Ka): the flat slap', blurb: 'The flat left hand slaps the bayan and stays: a dry, short sound with no ring.', bol: 'Ke', deva: 'के', S: { name: 'Ke', part: 'centre', a: 0 }, hand: 'L', fingers: ['L2', 'L3', 'L4'],
    zone: { t: 'zone', drum: 'B', part: 'head', c: '#ffd23f' }, zoneLabel: 'whole head', dotLabel: 'flat hand',
    texts: [
      ['Ke is dry and short', 'Ke (also written Ka or Kat) is a slap. The sound is short and flat. It is the opposite of Ge.'],
      ['Flat hand', 'Hold your left hand flat, fingers together. The heel of the palm stays near you on the skin; the fingers lift, ready to drop across the head.'],
      ['Slap and stay', 'Drop the whole flat hand on the skin and leave it there. The sound stops straight away. Do not slap hard: a soft, quick drop is enough.'],
      ['Side view', 'The hand tips up only a little from the heel. Palm and fingers land flat.'],
      ['From above', 'The hand covers the middle of the bayan. The fingertips reach the far edge.'],
      ['Say it first: "Ke"', 'Say a short, dry "Ke" with a clap. (के)'],
    ] }),
  // ------------------------------------------------------------------ TWO HANDS
  {
    id: 'dha', title: 'Dha and Dhin: both hands together', blurb: 'Dha = Na + Ge. Dhin = Tin + Ge. Right and left land at the very same moment.',
    cam: 'both', actors: KID, init: { A: { pose: 'sit', hands: 'ready' } },
    steps: [
      { cap: 'Dha = Na + Ge', txt: 'Dha is two sounds at once: Na on the dayan (right hand, index finger) and Ge on the bayan (left hand). It sounds big and full.', dur: 1.0, hold: 3.2, cam: 'both', A: { pose: 'sit', R: 'Na:hover', L: 'Ge:hover', fingers: ['R2', 'R4', 'L3', 'L4'] },
        marks: [dz('kinar', '', { c: '#3fb8ff', o: 0.55 }), bz('maidan', '', { c: '#ffd23f', o: 0.45 }), { t: 'label', text: 'Dha', x: -0.02, y: 0.62, z: -0.33, s: 0.065, bg: 'rgba(224,69,123,.95)' }] },
      { cap: 'Both hands land together', txt: 'The two hands come down together. Both fingers touch at the same moment. Count "one" and play Dha.', dur: 0.5, hold: 3.8, cam: 'both', A: { pose: 'sit', R: 'Na:contact', L: 'Ge:contact', fingers: ['R2', 'R4', 'L3', 'L4'] }, play: { bols: 'Dha - Dha - Dha - Dha -', unit: 1.0, delay: 0.5 } },
      { cap: 'Dhin = Tin + Ge', txt: 'Dhin uses the same left hand (Ge) with Tin on the right: the index finger taps beside the syahi and the ring finger rests on its edge.', dur: 1.0, hold: 4.0, cam: 'both', A: { pose: 'sit', R: 'Tin:hover', L: 'Ge:hover', fingers: ['R2', 'R4', 'L3', 'L4'] }, play: { bols: 'Dhin - Dhin - Dhin - Dhin -', unit: 1.0, delay: 0.5 } },
      { cap: 'Dha and Dhin, one after another', txt: 'Now alternate: Dha Dhin Dha Dhin. Listen: do the two hands sound at the same time? If not, slow down.', dur: 0.8, hold: 4.4, cam: 'behind', A: { pose: 'sit', R: 'Na:hover', L: 'Ge:hover' }, play: { bols: 'Dha Dhin Dha Dhin Dha Dhin Dha Dhin', unit: 0.8, delay: 0.3 } },
      { cap: 'Dha Ge', txt: 'Often you hear "Dha Ge": Dha, then the left hand alone with Ge. It sounds like a little bounce.', dur: 0.8, hold: 4.2, cam: 'both', A: { pose: 'sit', R: 'Na:hover', L: 'Ge:hover' }, play: { bols: 'Dha Ge Dha Ge Dha Ge Dha Ge', unit: 0.55, delay: 0.3 } },
    ],
  },
  {
    id: 'tirakita', title: 'Tirakita: four fast notes', blurb: 'Ti-Ra-Ki-Ta are four quick closed sounds that fit in one beat: right, right, left, right. Start slow.',
    cam: 'both', actors: KID, init: { A: { pose: 'sit', hands: 'ready' } },
    steps: [
      { cap: 'Four sounds in one beat', txt: 'Tirakita is Ti-Ra-Ki-Ta: four quick sounds in the time of one beat. Say it first, many times: "Ti-ra-ki-ta, Ti-ra-ki-ta".', dur: 1.0, hold: 3.0, cam: 'behind', A: { pose: 'sit', hands: 'ready' },
        marks: [{ t: 'label', text: 'Ti-Ra-Ki-Ta   तिरकिट', x: 0, y: 0.8, z: -0.33, s: 0.06, bg: 'rgba(224,69,123,.95)' }] },
      { cap: 'Very slow: right, right, left, right', txt: 'Play it very slowly, one sound at a time. Ti: middle and ring fingers on the syahi. Ra: index finger on the syahi. Ki: the flat left hand. Ta: middle and ring fingers again, closed. Schools differ here: follow your teacher.', dur: 0.7, hold: 7.5, cam: 'both', A: { pose: 'sit', hands: 'ready' }, play: { bols: 'Ti Ra Ki Ta - - - - Ti Ra Ki Ta - - - -', unit: 0.55, delay: 0.3 } },
      { cap: 'A bit faster', txt: 'Now one tirakita per beat, with a gap. Keep the notes even, like four equal drops of rain.', dur: 0.7, hold: 5.0, cam: 'both', A: { pose: 'sit', hands: 'ready' }, play: { bols: '(Ti Ra Ki Ta) - (Ti Ra Ki Ta) - (Ti Ra Ki Ta) -', unit: 0.9, delay: 0.3 } },
      { cap: 'Keep the hands soft', txt: 'If the hands tense, stop, shake them out, and slow down. Speed comes later; even notes come first.', dur: 0.8, hold: 5.0, cam: 'top', A: { pose: 'sit', hands: 'ready' }, play: { bols: '(Ti Ra Ki Ta) (Ti Ra Ki Ta) (Ti Ra Ki Ta) (Ti Ra Ki Ta)', unit: 0.9, delay: 0.3 } },
    ],
  },
  // ------------------------------------------------------------------ COUNTING AND TAALS
  {
    id: 'count', title: 'Clap and wave: counting a taal', blurb: 'Tali (clap) and khali (wave) show where you are in the cycle. Say the bols aloud before you play.',
    cam: 'parent', actors: BOTH, init: { A: { pose: 'sit', hands: 'knee' }, P: P0 }, taal: 'teentaal',
    steps: [
      { cap: 'A taal is a cycle of beats', txt: 'A taal is a rhythm cycle. Teentaal has 16 beats in four groups of 4. The first beat, called sam, is the most important: all good phrases return to it.', dur: 1.0, hold: 3.2, cam: 'parent', A: { pose: 'sit', hands: 'knee' }, P: { pose: 'twistToKid', hands: 'lap' } },
      { cap: 'Tali is a clap, khali is a wave', txt: 'On the beats marked X, 2 and 3 you CLAP (tali). On the beat marked 0 you WAVE the hand palm-up (khali, "empty"). The parent shows it now.', dur: 0.6, hold: 15.5, cam: 'parent', A: { pose: 'sit', hands: 'knee' }, P: { pose: 'twistToKid', hands: 'lap' },
        play: { bols: 'Dha Dhin Dhin Dha Dha Dhin Dhin Dha Dha Tin Tin Ta Ta Dhin Dhin Dha', unit: 0.8, delay: 0.4, taal: 'teentaal', recite: true } },
      { cap: 'Say the bols aloud (bol padhant)', txt: 'Recite the bols out loud with the claps: "Dha Dhin Dhin Dha". This is called bol padhant. In the tabla tradition we always say a bol before we play it.', dur: 0.6, hold: 15.5, cam: 'behind', A: { pose: 'sit', hands: 'knee' }, P: { pose: 'twistToKid', hands: 'lap' },
        play: { bols: 'Dha Dhin Dhin Dha Dha Dhin Dhin Dha Dha Tin Tin Ta Ta Dhin Dhin Dha', unit: 0.8, delay: 0.4, taal: 'teentaal', recite: true } },
      { cap: 'Now both: you play, parent claps', txt: 'Your child plays the theka while the parent claps and waves. Even a parent who is not a musician can keep this count. It is a team job.', dur: 0.6, hold: 15.5, cam: 'parent', A: { pose: 'sit', hands: 'ready' }, P: { pose: 'twistToKid', hands: 'lap' },
        play: { bols: 'Dha Dhin Dhin Dha Dha Dhin Dhin Dha Dha Tin Tin Ta Ta Dhin Dhin Dha', unit: 0.8, delay: 0.4, taal: 'teentaal' } },
    ],
  },
  ...['keherwa', 'dadra', 'teentaal', 'jhaptaal', 'ektaal'].map((tid) => thekaLesson(tid)),
  {
    id: 'tihai', title: 'A first tihai', blurb: 'A short phrase played three times so that the last note lands exactly on sam.',
    cam: 'behind', actors: BOTH, init: { A: { pose: 'sit', hands: 'ready' }, P: P0 }, taal: 'keherwa',
    steps: [
      { cap: 'What is a tihai?', txt: 'A tihai is a phrase played three times, with a small gap between, so that the very last note falls on sam, the first beat of the next cycle. It is a beautiful way to finish a piece. This one is for advanced students.', dur: 1.0, hold: 3.6, cam: 'behind', A: { pose: 'sit', hands: 'ready' }, P: { pose: 'twistToKid', hands: 'lap' } },
      { cap: 'The phrase: Dhin Na Dha', txt: 'Our phrase is three beats: "Dhin Na Dha". Say it, clap it, then play it.', dur: 0.7, hold: 5.0, cam: 'both', A: { pose: 'sit', hands: 'ready' }, play: { bols: 'Dhin Na Dha - - -', unit: 0.9, delay: 0.3 } },
      { cap: 'Three times with a gap', txt: 'Dhin Na Dha, rest, Dhin Na Dha, rest, Dhin Na Dha. That is 3 + 1 + 3 + 1 + 3 = 11 beats. Count the rests out loud.', dur: 0.7, hold: 11.0, cam: 'behind', A: { pose: 'sit', hands: 'ready' }, marks: [{ t: 'label', text: '3 + 1 + 3 + 1 + 3 = 11', x: 0, y: 0.78, z: -0.33, s: 0.07 }],
        play: { bols: 'Dhin Na Dha - Dhin Na Dha - Dhin Na Dha', unit: 0.85, delay: 0.3, recite: true } },
      { cap: 'Land on sam', txt: 'We start the tihai on beat 7 of Keherwa, after six beats of theka. The last Dha lands on beat 1 of the third cycle: sam. The parent claps on sam to check.', dur: 0.7, hold: 16.0, cam: 'parent', A: { pose: 'sit', hands: 'ready' }, P: { pose: 'twistToKid', hands: 'lap' },
        play: { bols: 'Dha Ge Na Ti Na Ka Dhin Na Dha - Dhin Na Dha - Dhin Na Dha', unit: 0.7, delay: 0.4, taal: 'keherwa' } },
    ],
  },
  // ------------------------------------------------------------------ CARE, SETUP, RESPECT
  {
    id: 'namaste', title: 'Respect: namaste and the guru', blurb: 'Tabla comes from a teacher-student tradition. A small bow shows respect for the teacher and the instrument.',
    cam: 'behind', actors: BOTH, init: { A: { pose: 'sit', hands: 'knee' }, P: P0 },
    steps: [
      { cap: 'Begin with namaste', txt: 'Before you play, place your palms together at your chest and bow your head a little. This thanks your teacher, your parents, and the instrument.', dur: 1.0, hold: 3.0, cam: 'front', A: { pose: 'sitTall', hands: 'namaste' } },
      { cap: 'A small bow', txt: 'Many families touch the drum and then the forehead as a sign of respect. Do it gently and with a calm face. Do not step over the tabla or put it on the floor in a rush.', dur: 1.2, hold: 3.0, cam: 'posture', A: { pose: 'bow', hands: 'namaste' } },
      { cap: 'Sit lower than your teacher', txt: 'Traditionally a student sits slightly lower than the guru and listens first. At home your child can greet you, the "teacher of the day", with a bow too.', dur: 1.0, hold: 3.0, cam: 'parent', A: { pose: 'sit', hands: 'namaste' }, P: { pose: 'twistToKid', hands: 'lap' } },
      { cap: 'A companion, not a replacement', txt: 'This tool is a companion. A guru can hear and correct what a screen cannot. If you can, find a teacher and show them this.', dur: 1.0, hold: 3.0, cam: 'behind', A: { pose: 'sit', hands: 'ready' } },
    ],
  },
  {
    id: 'tune', title: 'Care and tuning', blurb: 'Where a teacher taps to tune the dayan, and how to look after the skin.',
    cam: 'dayanFar', actors: KID, init: { A: { pose: 'sit', hands: 'knee' } },
    steps: [
      { cap: 'Gentle taps tune the dayan', txt: 'The dayan is tuned by tapping the gajra (the braided ring) and the wooden blocks (gattha) with a small hammer. Tapping down tightens the skin and raises the note.', dur: 1.0, hold: 3.6, cam: 'dayanFar', A: { pose: 'sit', hands: 'knee' },
        marks: [{ t: 'arrow', from: [0.19, 0.4, -0.29], to: [0.19, 0.285, -0.29], c: C.gold, label: 'tap gajra down: higher', ly: 0.06, w: 0.004 }, { t: 'arrow', from: [0.245, 0.2, -0.33], to: [0.245, 0.1, -0.33], c: C.gold, label: 'tap block down: higher', ly: 0.06, w: 0.004 }] },
      { cap: 'Go slowly and let a teacher start', txt: 'Over-tightening can tear the skin. Make tiny changes, one block at a time, and check the note. Ask a teacher or a tabla shop to tune it the first time.', dur: 1.0, hold: 3.2, cam: 'dayanFar', A: { pose: 'sit', hands: 'knee' },
        marks: [{ t: 'label', text: 'Small taps only', x: 0.15, y: 0.5, z: -0.33, s: 0.048, bg: 'rgba(229,72,77,.95)' }] },
      { cap: 'The bayan has no tuning blocks', txt: 'The bayan is not tuned to a note. It is checked for a good, round bass sound. Keep the straps tidy and the metal bowl dry.', dur: 1.0, hold: 3.2, cam: 'bayanFar', A: { pose: 'sit', hands: 'knee' } },
      { cap: 'Care: dry, shaded, covered', txt: 'Keep the tabla away from damp, direct sun and heaters. Cover it with its cloth covers after use. Clean your hands before playing: oils and food harm the skin. Never place a drink on it.', dur: 1.0, hold: 3.4, cam: 'room', A: { pose: 'sit', hands: 'knee' } },
      { cap: 'Dry skin and strong skin', txt: 'Too dry and the skin cracks, too damp and the note goes flat. If the sound is dull or buzzing, ask a teacher or a shop to check it. The syahi can crack: do not scrape it.', dur: 1.0, hold: 3.2, cam: 'dayanTop', A: { pose: 'sit', hands: 'knee' }, marks: [dz('syahi', 'syahi: do not scrape', { c: '#ff3d71', o: 0.55 })] },
    ],
  },
  {
    id: 'space', title: 'A small corner at home', blurb: 'The tabla is quiet enough for apartments. A mat, a corner and a cloth ring on a non-slip mat are all you need.',
    room: 'small', cam: { at: [0, 0.4, -0.1], d: 2.2, az: 150, el: 18 }, actors: BOTH, init: { A: { pose: 'sit', hands: 'knee' }, P: { x: -0.9, z: 0.6, face: -60, pose: 'twistToKid', hands: 'lap' } },
    steps: [
      { cap: 'Choose a corner', txt: 'Pick a quiet corner with a wall behind the drums. Good light helps you see the hands. A small rug or folded blanket is enough.', dur: 1.0, hold: 3.2, cam: { at: [0, 0.4, -0.1], d: 2.2, az: 150, el: 18 }, A: { pose: 'sit', hands: 'knee' } },
      { cap: 'A non-slip mat under the drums', txt: 'The drums sit on their cloth rings. Put a thin rubber or non-slip mat under them so they do not walk. Keep a little space around.', dur: 1.0, hold: 3.2, cam: 'top', A: { pose: 'sit', hands: 'knee' } },
      { cap: 'Apartment-friendly volume', txt: 'The tabla is much quieter than a drum kit. If the neighbours need quiet, play softly with the fingertips, or place a thin cloth on the head for practice. Tell neighbours your practice times.', dur: 1.0, hold: 3.4, cam: 'parent', A: { pose: 'sit', hands: 'ready' } },
      { cap: 'Parent at your side', txt: 'The parent sits close enough to watch the hands and to clap the taal. Keep water and a clean cloth nearby. End with the drums covered.', dur: 1.0, hold: 3.2, cam: 'parent', A: { pose: 'sit', hands: 'ready' }, P: { pose: 'twistToKid', hands: 'lap' } },
    ],
  },
];

// a theka lesson: counting, then play with the parent clapping
function thekaLesson(tid) {
  const TL = {
    keherwa: { cap: ['Keherwa: 8 beats', 'Dha Ge Na Ti | Na Ka Dhi Na. Two halves of 4. Clap on 1 (sam). Wave on 5 (khali).'], tip: 'Feel it as two bars of four. The first Dha is the loudest.', unit: [1.0, 0.7, 0.55], cycles: 2 },
    dadra: { cap: ['Dadra: 6 beats', 'Dha Dhi Na | Dha Tu Na. Two halves of 3. Clap on 1 (sam). Wave on 4 (khali).'], tip: 'Rock it gently: ONE-two-three, FOUR-five-six. The second half uses Tu (Tun) instead of Dhi.', unit: [1.0, 0.7, 0.55], cycles: 3 },
    teentaal: { cap: ['Teentaal: 16 beats', 'Four sets of 4. Clap on 1, 5 and 13, wave on 9. The bols change in the third set to Tin and Ta (right hand only, no bayan).'], tip: 'When the bayan stops (Tin, Tin, Ta, Ta) you are on the khali side. Listen for the lighter sound.', unit: [1.0, 0.75, 0.6], cycles: 1 },
    jhaptaal: { cap: ['Jhaptaal: 10 beats', 'Sets of 2 + 3 + 2 + 3. Clap on 1, 3 and 8, wave on 6.'], tip: 'Count the sets out loud first: "two, three, two, three".', unit: [1.0, 0.75, 0.6], cycles: 2 },
    ektaal: { cap: ['Ektaal: 12 beats', 'Six sets of 2. Clap on 1, 5, 9 and 11, wave on 3 and 7. The bols and marks vary between schools; this is one common version.'], tip: 'Practise the (Dha Ge) and (Ti Ra Ki Ta) beats on their own first.', unit: [1.0, 0.8, 0.65], cycles: 1 },
  }[tid];
  const T = TAALS_DATA[tid];
  const rep = (s, n) => Array.from({ length: n }, () => s).join(' ');
  return {
    id: tid, title: `${T.name}: the theka`, blurb: T.note, cam: 'behind', actors: BOTH, init: { A: { pose: 'sit', hands: 'ready' }, P: P0 }, taal: tid,
    steps: [
      { cap: TL.cap[0], txt: TL.cap[1], dur: 1.0, hold: 3.4, cam: 'parent', A: { pose: 'sit', hands: 'ready' }, P: { pose: 'twistToKid', hands: 'lap' } },
      { cap: 'Say it and clap it first', txt: `Say the bols out loud while the parent claps (tali) and waves (khali): ${T.bols.replace(/[()]/g, '')}. ${TL.tip}`, dur: 0.6, hold: 4, cam: 'parent', A: { pose: 'sit', hands: 'knee' }, P: { pose: 'twistToKid', hands: 'lap' },
        play: { bols: T.bols, unit: TL.unit[0], delay: 0.4, taal: tid, recite: true } },
      { cap: 'Play it slowly', txt: 'Now play it very slowly. Look at the notation below: the highlighted bol is the one you play now. The big lamp on the beat bar is sam.', dur: 0.6, hold: 3, cam: 'behind', A: { pose: 'sit', hands: 'ready' }, P: { pose: 'twistToKid', hands: 'lap' },
        play: { bols: T.bols, unit: TL.unit[0], delay: 0.4, taal: tid } },
      { cap: 'Hands close up', txt: 'Watch the two hands: the right hand on the dayan, the left on the bayan. Where there is no bayan note, the left hand rests.', dur: 0.6, hold: 3, cam: 'both', A: { pose: 'sit', hands: 'ready' }, P: { pose: 'twistToKid', hands: 'lap' },
        play: { bols: T.bols, unit: TL.unit[1], delay: 0.4, taal: tid } },
      { cap: 'Keep going, a little faster', txt: `Play ${TL.cycles > 1 ? TL.cycles + ' rounds' : 'it again'} without stopping. Come back to sam each time. Slow down if you lose the count.`, dur: 0.6, hold: 3, cam: 'top', A: { pose: 'sit', hands: 'ready' }, P: { pose: 'twistToKid', hands: 'lap' },
        play: { bols: Array.from({ length: TL.cycles }, () => T.bols).join(' '), unit: TL.unit[2], delay: 0.4, taal: tid } },
    ],
  };
}
import { TAALS as TAALS_DATA } from './taals.js';

export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
