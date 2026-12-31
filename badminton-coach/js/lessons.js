// 3D lessons. Each lesson is a short animation made of steps. Court coordinates (metres):
// x across (the near player's right is +x), z along the court, net at z = 0, near side z > 0, far side z < 0.
// A = you (the child, right-handed, orange), A2 = partner, B / B2 = opponents (blue / purple), P = parent.
// Shuttle flights: from/to are [x, y, z] or 'A.racket' (the racket head of A at that moment).

const kid = (label, shirt, extra = {}) => ({ label, shirt, shorts: '#243b53', hair: '#2b1d14', ...extra });
const ACT = {
  A: kid('You', '#f08a24', { band: '#ffffff' }),
  A2: kid('Partner', '#1fa6a0', { hair: '#3a2416', ponytail: true, skin: '#c98d5f', labelBg: 'rgba(31,166,160,.9)' }),
  B: kid('Opponent', '#3b6fd6', { skin: '#efc29b', hair: '#1c1c1c', racket: '#2b5fd0', labelBg: 'rgba(59,111,214,.9)' }),
  B2: kid('Opponent', '#8e5bd6', { skin: '#b9774e', hair: '#111', ponytail: true, racket: '#7b45c4', labelBg: 'rgba(142,91,214,.9)' }),
  P: { label: 'Parent', shirt: '#2f6f4f', shorts: '#3b3b3b', hair: '#3a2a1c', scale: 1.2, skin: '#d99d6d', racket: '#2f6f4f', labelBg: 'rgba(47,111,79,.9)' },
};
const pick = (...ids) => Object.fromEntries(ids.map((i) => [i, ACT[i]]));

const s = (x, z, pose, face = 0) => ({ x, z, pose, face });          // near-side player state
const f = (x, z, pose, face = 180) => ({ x, z, pose, face });        // far-side player state (faces the near side)

const BASE_Z = 3.4;
const C = { out: '#ff5a36', good: '#1fa64a', blue: '#2b6cb0', gold: '#ffd23f', purple: '#8e5bd6' };

export const LESSONS = [
  // ------------------------------------------------------------------ COURT
  {
    id: 'court', title: 'Meet the court', cam: { at: [0, 0, 0], d: 21, az: 0, el: 52 },
    blurb: 'Lines, sides and service boxes. Singles and doubles use the same court, with different lines.',
    actors: pick('A', 'B'),
    init: { A: s(0, 4.2, 'ready'), B: f(0, -4.2, 'ready') },
    steps: [
      { cap: 'One court, two games', txt: 'A badminton court is 13.4 m long. For doubles it is 6.1 m wide.', dur: 0.9, hold: 2.6,
        marks: [
          { t: 'arrow', pts: [[-3.55, 6.7], [-3.55, -6.7]], c: C.blue, label: '13.4 m long', ly: 0.5 },
          { t: 'arrow', pts: [[-3.05, 7.25], [3.05, 7.25]], c: C.blue, label: '6.1 m wide (doubles)', ly: 0.5 },
        ] },
      { cap: 'Singles: long and narrow', txt: 'In singles, the outer side alleys are out. The court is 5.18 m wide.', dur: 0.7, hold: 2.6,
        marks: [{ t: 'zone', x0: -2.59, z0: -6.7, x1: 2.59, z1: 6.7, c: C.blue, o: 0.28, label: 'Singles court', ls: 0.5 }] },
      { cap: 'Doubles: the side alleys count', txt: 'In doubles, the two narrow side alleys are IN, so the court is wider.', dur: 0.7, hold: 2.6,
        marks: [
          { t: 'zone', x0: 2.59, z0: -6.7, x1: 3.05, z1: 6.7, c: C.gold, o: 0.6 }, { t: 'zone', x0: -3.05, z0: -6.7, x1: -2.59, z1: 6.7, c: C.gold, o: 0.6 },
          { t: 'label', text: 'Side alleys: doubles only', x: 0, y: 0.7, z: 0.0, s: 0.5 },
        ] },
      { cap: 'The net is 1.55 m high', txt: 'The net is 1.55 m at the posts (a little lower, 1.52 m, in the middle).', dur: 0.9, hold: 2.4, cam: { at: [0, 0.9, 1.5], d: 9, az: 50, el: 12 },
        marks: [{ t: 'label', text: 'Net: 1.55 m', x: 0, y: 2.0, z: 0, s: 0.5 }] },
      { cap: 'Serving boxes', txt: 'You serve from one box to the box diagonally across the net, never straight ahead.', dur: 0.9, hold: 2.8, cam: { at: [0, 0, 0], d: 21, az: 0, el: 52 },
        marks: [
          { t: 'zone', x0: 0, z0: 1.98, x1: 3.05, z1: 5.94, c: C.good, o: 0.4, label: 'Server', ls: 0.4 },
          { t: 'zone', x0: -3.05, z0: -5.94, x1: 0, z1: -1.98, c: C.out, o: 0.4, label: 'Receiver', ls: 0.4 },
          { t: 'arrow', pts: [[1.5, 3.2], [-1.5, -3.4]], c: '#ffffff', y: 0.5, w: 0.1 },
        ] },
      { cap: 'Doubles box is short and wide', txt: 'In doubles the box is short: the back line for serving is the inner line, 0.76 m in from the end.', dur: 0.6, hold: 2.6,
        marks: [
          { t: 'zone', x0: 0, z0: 1.98, x1: 3.05, z1: 5.94, c: C.gold, o: 0.5, label: 'Doubles serve box', ls: 0.4 },
          { t: 'zone', x0: 0, z0: 5.94, x1: 3.05, z1: 6.7, c: '#aaaaaa', o: 0.35, label: 'Out for the serve', ls: 0.34 },
        ] },
      { cap: 'Singles box is long and thin', txt: 'In singles the box is long and narrow: all the way to the back line, but not the side alleys.', dur: 0.6, hold: 2.6,
        marks: [
          { t: 'zone', x0: 0, z0: 1.98, x1: 2.59, z1: 6.7, c: C.blue, o: 0.45, label: 'Singles serve box', ls: 0.4 },
          { t: 'zone', x0: 2.59, z0: 1.98, x1: 3.05, z1: 6.7, c: '#aaaaaa', o: 0.35 },
        ] },
      { cap: 'On the line is IN', txt: 'If any part of the shuttle touches a line, it is in. Only a shuttle that lands outside the line is out.', dur: 0.8, hold: 2.8,
        cam: { at: [1.5, 0, -4], d: 6.5, az: 20, el: 40 },
        shuttle: { from: [1.5, 1.2, -4.3], to: [2.59, 0.05, -4.3], apex: 0.4, len: 1.1 },
        marks: [{ t: 'label', text: 'Touching the line = IN', x: 2.59, y: 1.0, z: -4.3, s: 0.46 }] },
    ],
  },

  // ------------------------------------------------------------------ GRIP
  {
    id: 'grip', title: 'Grip and racket', cam: { at: 'A', d: 3.4, az: 175, el: 8 },
    blurb: 'The handshake grip, the backhand thumb grip and a loose, quick hand.',
    actors: pick('A'),
    init: { A: s(0, 3.4, 'relaxed') },
    steps: [
      { cap: 'Shake hands with the racket', txt: 'Hold the racket up and shake hands with the handle, like meeting a friend.', dur: 0.9, hold: 2.8,
        A: { pose: ['ready', { rr: [0, 1, 0], rn: [1, 0, 0], ru: [0.45, -0.75, -0.35], rf: [-0.05, 0.75, -0.65] }] },
        marks: [{ t: 'label', text: 'Handshake grip', x: 0.55, y: 1.85, z: 3.2, s: 0.46 }] },
      { cap: 'Find the V', txt: 'The V between your thumb and first finger sits on the top edge of the handle. Fingers are relaxed, not squeezed.', dur: 0.5, hold: 3.0,
        A: { pose: ['ready', { rr: [0, 1, 0], rn: [1, 0, 0], ru: [0.45, -0.75, -0.35], rf: [-0.05, 0.75, -0.65] }] },
        marks: [{ t: 'label', text: 'V on the top edge', x: 0.55, y: 1.85, z: 3.2, s: 0.46 }] },
      { cap: 'Backhand: thumb on the flat side', txt: 'For shots on your left, slide your thumb up the wide flat side of the handle. The thumb pushes the racket.', dur: 0.9, hold: 3.0,
        A: { pose: ['backhandReady', { rr: [-0.1, 1, 0], rn: [0, 0, -1] }] },
        marks: [{ t: 'label', text: 'Thumb on the flat side', x: -0.2, y: 1.85, z: 3.2, s: 0.46 }] },
      { cap: 'Loose, then tight', txt: 'Keep the fingers loose between shots. Squeeze quickly at the moment you hit, then relax again.', dur: 0.9, hold: 2.8,
        A: { pose: 'ready' },
        marks: [{ t: 'label', text: 'Squeeze only at the hit', x: 0.55, y: 1.85, z: 3.2, s: 0.46 }] },
    ],
  },

  // ------------------------------------------------------------------ READY / SPLIT STEP
  {
    id: 'ready', title: 'Ready position and split step', cam: { at: 'A', d: 4.4, az: 28, el: 8 },
    blurb: 'How to stand while you wait, and the tiny hop that makes every first step faster.',
    actors: pick('A', 'B'),
    init: { A: s(0, BASE_Z, 'relaxed'), B: f(0, -4.4, 'ready'), shuttle: [0.15, 1.2, -4.3] },
    steps: [
      { cap: 'Ready stance', txt: 'Feet a little wider than your shoulders. Knees soft. Weight on the balls of your feet, like a goalkeeper.', dur: 1.0, hold: 2.8,
        A: { pose: 'ready' } },
      { cap: 'Racket up, head up', txt: 'Racket in front of your chest. Other arm out for balance. Eyes on the shuttle, not on the floor.', dur: 0.6, hold: 2.8, cam: { at: 'A', d: 3.1, az: 155, el: 6 } },
      { cap: 'Wait at your base', txt: 'After every shot, come back to the middle of your court. This spot is called your base.', dur: 0.6, hold: 2.8, cam: { at: [0, 0, 2.2], d: 13, az: 0, el: 60 },
        marks: [{ t: 'disc', x: 0, z: BASE_Z, r: 0.45, c: C.gold, label: 'Base', ly: 0.8 }] },
      { cap: 'Split step: hop as they hit', txt: 'Just as the opponent hits, give a tiny hop. Land when they have hit, so both feet are ready to push.', dur: 0.9, hold: 0.5, cam: { at: 'A', d: 5.5, az: 30, el: 8 },
        B: { pose: 'overheadHit' }, A: { pose: 'split' },
        shuttle: { from: 'B.racket', to: [1.5, 1.3, 3.1], apex: 3.0, len: 1.8 } },
      { cap: 'Push off to the shuttle', txt: 'Land, then push off the foot nearest the shuttle. The hop makes your first step fast.', dur: 0.8, hold: 1.4,
        A: { x: 1.45, z: 3.2, pose: 'sideReach' }, B: { pose: 'ready' } },
      { cap: 'Hit, then go back to base', txt: 'Hit, then run back to your base straight away and get ready again.', dur: 1.1, hold: 2.0, cam: { at: [0, 0, 2.2], d: 13, az: 0, el: 60 },
        A: { x: 0, z: BASE_Z, pose: 'ready' },
        marks: [{ t: 'disc', x: 0, z: BASE_Z, r: 0.45, c: C.gold, label: 'Base', ly: 0.8 }, { t: 'arrow', pts: [[1.45, 3.2], [0.1, BASE_Z]], c: C.out, w: 0.1 }] },
    ],
  },

  // ------------------------------------------------------------------ FOOTWORK
  {
    id: 'footwork', title: 'Footwork: six corners', cam: { at: [0, 0, 3.2], d: 11.5, az: 0, el: 52 },
    blurb: 'Move from base to each corner and back. Short steps, light feet.',
    actors: pick('A'),
    init: { A: s(0, BASE_Z, 'ready') },
    steps: [
      { cap: 'Six corners from base', txt: 'Imagine six spots around you. Every shot starts at the base and ends back at the base.', dur: 0.8, hold: 3.0,
        marks: [
          { t: 'disc', x: 0, z: BASE_Z, r: 0.4, c: C.gold, label: 'Base', ly: 0.8 },
          { t: 'disc', x: 1.9, z: 1.2, r: 0.28, c: C.blue, label: '1', ly: 0.6 }, { t: 'disc', x: -1.9, z: 1.2, r: 0.28, c: C.blue, label: '2', ly: 0.6 },
          { t: 'disc', x: 2.3, z: 3.5, r: 0.28, c: C.blue, label: '3', ly: 0.6 }, { t: 'disc', x: -2.3, z: 3.5, r: 0.28, c: C.blue, label: '4', ly: 0.6 },
          { t: 'disc', x: 2.0, z: 5.9, r: 0.28, c: C.blue, label: '5', ly: 0.6 }, { t: 'disc', x: -2.0, z: 5.9, r: 0.28, c: C.blue, label: '6', ly: 0.6 },
        ] },
      { cap: '1: front right, lunge', txt: 'Step 1 to step 4: quick small steps. Step 5: big step with your RIGHT foot. Land on the toe-ball, then bend the front knee to about 90\u00b0, over the ankle, and reach with the racket. Push back with the right foot. Follow the numbered footprints: blue is right, orange is left.', dur: 1.0, hold: 2.4,
        A: { ...s(1.8, 1.45, 'lungeFwd', 4), lead: 'R' },
        marks: [{ t: 'disc', x: 1.9, z: 1.2, r: 0.28, c: C.blue, label: '1', ly: 0.6 }, { t: 'arrow', pts: [[0, BASE_Z], [1.7, 1.5]], c: C.out, w: 0.1 }] },
      { cap: 'Back to base', txt: 'Push off the right foot. Step 1, step 2, step 3, step 4, step 5, and you are home. Keep the knees bent all the way.', dur: 1.0, hold: 1.1, A: { ...s(0, BASE_Z, 'ready'), lead: 'L' },
        marks: [{ t: 'arrow', pts: [[1.7, 1.5], [0.1, BASE_Z]], c: C.good, w: 0.1 }] },
      { cap: '2: front left, lunge', txt: 'Step 1 to step 4: small quick steps. Step 5: big step with the right foot, then bend the front knee. The right foot always lands last. Keep your balance and your back straight.', dur: 1.0, hold: 2.4,
        A: { ...s(-1.8, 1.45, 'lungeFwd', -8), lead: 'R' },
        marks: [{ t: 'disc', x: -1.9, z: 1.2, r: 0.28, c: C.blue, label: '2', ly: 0.6 }, { t: 'arrow', pts: [[0, BASE_Z], [-1.7, 1.5]], c: C.out, w: 0.1 }] },
      { cap: '3: side step to the right', txt: 'Step 1: right foot out to the side. Step 2: left foot closes up. Steps 3 to 6: side, close, side, close. Step 7: right foot out again, then bend and hit. Do not cross your feet.', dur: 1.6, hold: 1.4,
        A: { ...s(2.2, 3.5, 'sideReach', 0), lead: 'R' }, cam: { at: [0, 0, 3.2], d: 11.5, az: 0, el: 52 },
        marks: [{ t: 'disc', x: 2.3, z: 3.5, r: 0.28, c: C.blue, label: '3', ly: 0.6 }, { t: 'arrow', pts: [[0, BASE_Z], [2.1, 3.5]], c: C.out, w: 0.1 }] },
      { cap: '4: side step to the left', txt: 'Step 1: turn the shoulders and push off the right foot. Step 2: left foot out. Steps 3 to 6: keep stepping left, the right foot crossing behind. Step 7: right foot crosses behind, then bend and hit. Your back faces the net.', dur: 1.6, hold: 1.4,
        A: { ...s(-2.1, 3.6, 'backhandHit', 10), lead: 'R' },
        marks: [{ t: 'disc', x: -2.3, z: 3.5, r: 0.28, c: C.blue, label: '4', ly: 0.6 }, { t: 'arrow', pts: [[0, BASE_Z], [-2.0, 3.6]], c: C.out, w: 0.1 }] },
      { cap: '5: back right, step and turn', txt: 'Step 1: turn sideways. Steps 2 to 7: small side steps back. Step 8: jump and land on the toe-ball, then heel, and bend. Get behind the shuttle.', dur: 1.9, hold: 1.5,
        A: { ...s(2.0, 5.7, 'trophy', 0), lead: 'L' },
        marks: [{ t: 'disc', x: 2.0, z: 5.9, r: 0.28, c: C.blue, label: '5', ly: 0.6 }, { t: 'arrow', pts: [[0, BASE_Z], [1.9, 5.6]], c: C.out, w: 0.1 }] },
      { cap: '6: back left', txt: 'Same steps on the other side. Step 1: turn. Steps 2 to 5: small side steps back. Step 6: land, bend and hit.', dur: 1.5, hold: 1.9,
        A: { ...s(-1.8, 5.7, 'trophy', 20), lead: 'L' },
        marks: [{ t: 'disc', x: -2.0, z: 5.9, r: 0.28, c: C.blue, label: '6', ly: 0.6 }, { t: 'arrow', pts: [[0, BASE_Z], [-1.8, 5.6]], c: C.out, w: 0.1 }] },
      { cap: 'Always go home', txt: 'After every corner, come back to base. Do it slowly first, then faster, with good balance.', dur: 1.1, hold: 2.4,
        A: s(0, BASE_Z, 'ready'), marks: [{ t: 'disc', x: 0, z: BASE_Z, r: 0.4, c: C.gold, label: 'Base', ly: 0.8 }] },
    ],
  },

  // ------------------------------------------------------------------ OVERHEAD CLEAR
  {
    id: 'clear', title: 'The overhead clear', cam: { at: 'A', d: 5.8, az: 90, el: 8 },
    blurb: 'The most important shot: a high, deep shot from your back court that lands near the opponent\'s back line.',
    actors: pick('A', 'B'),
    init: { A: s(0.4, 5.3, 'ready'), B: f(-0.2, -4.4, 'overheadHit'), shuttle: [0.1, 2.6, -4.2] },
    steps: [
      { cap: 'Get behind the shuttle', txt: 'Run back with small side steps until you are under the shuttle, with it in front of your shoulder.', dur: 1.0, hold: 1.5,
        B: { pose: 'overheadHit' }, A: s(0.5, 5.4, 'ready'),
        shuttle: { from: 'B.racket', to: [0.7, 2.5, 5.0], apex: 4.0, len: 2.2 }, cam: { at: [0, 1.0, 3.2], d: 11, az: 10, el: 22 } },
      { cap: 'Turn sideways, trophy pose', txt: 'Turn side-on. Racket arm up and back, elbow high. Point your other hand at the shuttle.', dur: 1.0, hold: 2.6,
        A: s(0.6, 5.3, 'trophy', -20), cam: { at: 'A', d: 4.4, az: 90, el: 8 } },
      { cap: 'Hit up and in front', txt: 'Turn your hips and chest, then reach up and hit the shuttle at the highest point, a little in front of you.', dur: 0.7, hold: 2.0,
        A: s(0.6, 5.2, 'overheadHit', 0), B: f(0, -4.4, 'ready'),
        shuttle: { from: 'A.racket', to: [-0.3, 0.03, -6.0], apex: 7.0, len: 2.1, ease: 1 }, cam: { at: 'A', d: 4.4, az: 90, el: 8 } },
      { cap: 'Follow through, then recover', txt: 'Let the racket swing down across your body. Then step back to base and get ready.', dur: 0.8, hold: 1.4,
        A: s(0.6, 5.0, 'overheadFollow', 10), cam: { at: 'A', d: 4.4, az: 90, el: 8 } },
      { cap: 'Aim deep', txt: 'A good clear is high enough that the opponent cannot reach it, and lands near the back line.', dur: 1.0, hold: 3.0,
        A: s(0, BASE_Z, 'ready'), cam: { at: [0, 0, 0], d: 21, az: 0, el: 52 },
        marks: [{ t: 'zone', x0: -2.59, z0: -6.7, x1: 2.59, z1: -5.0, c: C.good, o: 0.4, label: 'Land here', ls: 0.4 }] },
    ],
  },

  // ------------------------------------------------------------------ DROP SHOT
  {
    id: 'drop', title: 'The drop shot', cam: { at: 'A', d: 5.8, az: 90, el: 8 },
    blurb: 'Same preparation as a clear, but a soft touch so the shuttle drops just over the net.',
    actors: pick('A', 'B'),
    init: { A: s(0.5, 5.3, 'trophy', -20), B: f(0, -4.4, 'ready'), shuttle: [0.9, 2.6, 5.0] },
    steps: [
      { cap: 'Prepare like a clear', txt: 'The opponent should not know whether you will clear or drop. Use the same trophy pose.', dur: 0.6, hold: 2.4 },
      { cap: 'Slow the racket down', txt: 'Hit with a slower swing and a soft wrist. Think about "placing" the shuttle, not smashing it.', dur: 0.7, hold: 1.8,
        A: s(0.5, 5.2, 'overheadHit', 0),
        shuttle: { from: 'A.racket', to: [-0.5, 0.03, -1.7], apex: 2.1, len: 1.7, ease: 1 } },
      { cap: 'Land it close to the net', txt: 'The best drops fall just over the net, in the front court, so the opponent must run forward.', dur: 0.8, hold: 3.0,
        A: s(0.5, 5.0, 'overheadFollow', 10), cam: { at: [0, 0, 0], d: 21, az: 0, el: 52 },
        marks: [{ t: 'zone', x0: -2.59, z0: -1.98, x1: 2.59, z1: 0, c: C.good, o: 0.4, label: 'Land here', ls: 0.4 }] },
      { cap: 'Clear vs drop', txt: 'Mix them up. A deep clear pushes the opponent back, then a drop pulls them forward.', dur: 0.8, hold: 3.2, cam: { at: [0, 0, 0], d: 21, az: 0, el: 52 },
        A: s(0, BASE_Z, 'ready'),
        marks: [
          { t: 'arrow', pts: [[0.5, 5.2], [-0.3, -5.8]], c: C.blue, y: 0.3, label: 'Clear: long', ly: 0.5 },
          { t: 'arrow', pts: [[0.8, 5.2], [1.5, -1.4]], c: C.out, y: 0.3, label: 'Drop: short', ly: 0.5 },
        ] },
    ],
  },

  // ------------------------------------------------------------------ SMASH
  {
    id: 'smash', title: 'The smash', cam: { at: 'A', d: 5.2, az: 90, el: 8 },
    blurb: 'The attacking shot: hit the shuttle hard and steeply downwards. Start slowly and build up.',
    actors: pick('A', 'B'),
    init: { A: s(0.4, 4.7, 'trophy', -20), B: f(0, -4.5, 'ready'), shuttle: [0.7, 3.0, 4.2] },
    steps: [
      { cap: 'A high shuttle is your chance', txt: 'When the opponent hits the shuttle high, you can attack. Get under it, side-on, with the racket back.', dur: 0.7, hold: 2.2 },
      { cap: 'Jump and arch', txt: 'Bend your knees and jump a little. Lean back slightly, with the non-racket hand pointing up.', dur: 0.7, hold: 1.4, A: s(0.5, 4.6, 'smashJump', -10) },
      { cap: 'Hit it at the top', txt: 'Reach up, hit at the highest point in front of you, and snap your wrist so the shuttle goes steeply down.', dur: 0.5, hold: 1.8,
        A: s(0.5, 4.5, 'smashHit', 0), shuttle: { from: 'A.racket', to: [0.2, 0.03, -2.8], apex: 0.1, len: 0.65, ease: 1 } },
      { cap: 'Land and get ready', txt: 'Land softly on both feet with bent knees. Come back to base, ready for the return.', dur: 0.8, hold: 2.0,
        A: s(0.5, 4.6, 'smashLand', 15) },
      { cap: 'Smash safely', txt: 'Under-10s: practise the full swing without power first. Warm up the shoulder, and stop if it hurts.', dur: 0.7, hold: 3.0, A: s(0, BASE_Z, 'ready'),
        marks: [{ t: 'label', text: 'Technique first, power later', x: 0, y: 2.2, z: 3.4, s: 0.5 }] },
    ],
  },

  // ------------------------------------------------------------------ NET PLAY
  {
    id: 'net', title: 'Net play', cam: { at: [0.5, 0.9, 1.6], d: 8.2, az: 60, el: 14 },
    blurb: 'Soft shots at the net: push, lift and kill.',
    actors: pick('A', 'B'),
    init: { A: s(0.6, 2.8, 'netReady', 0), B: f(0.3, -4.4, 'overheadHit'), shuttle: [0.5, 2.0, -4.3] },
    steps: [
      { cap: 'Ready at the net', txt: 'Stand near the middle of the front court with the racket up in front. Watch the shuttle.', dur: 0.6, hold: 1.6 },
      { cap: 'The opponent drops it', txt: 'A drop shot comes over the net. Move in with a big step.', dur: 0.8, hold: 1.8,
        B: { pose: 'overheadHit' }, A: s(0.9, 2.0, 'lungeFwd', 4),
        shuttle: { from: 'B.racket', to: [1.1, 1.3, 1.5], apex: 1.2, len: 1.8 } },
      { cap: 'Lift when it is low', txt: 'If the shuttle is below the net tape, lift it up and deep with an underarm swing.', dur: 0.8, hold: 2.2,
        A: s(1.0, 1.6, 'lungeLow', 4), cam: { at: [0.5, 0.9, 1.6], d: 8.2, az: 60, el: 14 },
        marks: [{ t: 'ring', x: 1.0, y: 1.55, z: 1.1, r: 0.35, c: C.out, label: 'Tape height', ls: 0.34 }] },
      { cap: 'Up it goes', txt: 'Lift the shuttle high over the opponent so it falls near their back line. Then return to base.', dur: 0.6, hold: 2.2,
        A: s(1.0, 1.6, 'lungeLift', 4), shuttle: { from: 'A.racket', to: [-0.2, 0.03, -5.9], apex: 5.0, len: 2.4, ease: 1 } },
      { cap: 'Kill when it is high', txt: 'If the shuttle floats above the tape, hit it downwards at once. This is a net kill.', dur: 0.8, hold: 2.2,
        A: s(1.0, 1.7, 'netKill', 4), B: f(0, -4.4, 'ready'),
        shuttle: { from: [1.0, 1.95, 1.0], to: [-0.2, 0.03, -2.6], apex: 0.1, len: 0.8, t: 0.55 } },
      { cap: 'Or push it flat', txt: 'A gentle push past the opponent into the empty space also wins points. Keep the wrist firm.', dur: 0.8, hold: 2.4,
        cam: { at: [0, 0, 0], d: 21, az: 0, el: 52 }, A: s(0.8, 2.4, 'netReady', 0),
        marks: [{ t: 'arrow', pts: [[1.0, 1.4], [-1.5, -3.9]], c: C.out, y: 0.3, label: 'Push', ly: 0.5 }, { t: 'arrow', pts: [[1.0, 1.4], [0, -5.8]], c: C.blue, y: 0.3, label: 'Lift', ly: 0.5 }] },
    ],
  },

  // ------------------------------------------------------------------ DEFENCE
  {
    id: 'defence', title: 'Defence: block and lift', cam: { at: [0, 0.9, 3.5], d: 9.5, az: 35, el: 12 },
    blurb: 'When the shuttle is hit hard at you, stay low, stay calm, and get it back over the net.',
    actors: pick('A', 'B'),
    init: { A: s(0.2, BASE_Z, 'ready'), B: f(0.4, -4.4, 'smashHit'), shuttle: [0.5, 3.0, -4.3] },
    steps: [
      { cap: 'Low and wide', txt: 'Get low with your feet wide. Racket out in front, not by your body.', dur: 0.8, hold: 1.8, B: { pose: 'trophy' }, A: { pose: 'block' } },
      { cap: 'The smash arrives', txt: 'Keep your eyes on the shuttle. Do not swing big. A small movement is enough.', dur: 0.6, hold: 1.2,
        B: { pose: 'smashHit' }, shuttle: { from: 'B.racket', to: 'A.racket', apex: 0.05, len: 0.7, ease: 1 } },
      { cap: 'Block it soft', txt: 'Meet the shuttle in front and "catch" it with the racket. It drops just over the net.', dur: 0.4, hold: 1.8,
        A: s(0.5, 3.2, 'block', 0), shuttle: { from: 'A.racket', to: [0.2, 0.03, -0.9], apex: 0.7, len: 1.2, t: 0 } },
      { cap: 'Or lift it high', txt: 'If you cannot block, hit an underarm lift: high and deep, so you have time to recover.', dur: 0.9, hold: 2.4,
        B: { pose: 'ready' }, A: s(0.9, 3.0, 'lungeLift', 0), shuttle: { from: 'A.racket', to: [0, 0.03, -5.8], apex: 5.5, len: 2.4, t: 0.7 } },
      { cap: 'Stay in the game', txt: 'Defence is not giving up. A good block or lift can turn into your attack.', dur: 0.8, hold: 2.6, A: s(0, BASE_Z, 'ready') },
    ],
  },

  // ------------------------------------------------------------------ BACKHAND
  {
    id: 'backhand', title: 'Backhand', cam: { at: 'A', d: 3.6, az: 205, el: 10 },
    blurb: 'For shuttles on your left side: turn your back to the net and use your thumb.',
    actors: pick('A', 'B'),
    init: { A: s(-1.0, 3.3, 'ready'), B: f(0.2, -4.4, 'ready'), shuttle: [-1.9, 1.4, -4.2] },
    steps: [
      { cap: 'Shuttle on your left', txt: 'If it comes to your left side, do not stretch your forehand. Change to the backhand.', dur: 0.8, hold: 2.0,
        B: { pose: 'overheadHit' }, A: s(-1.1, 3.3, 'ready', 0), shuttle: { from: 'B.racket', to: [-2.0, 1.1, 3.6], apex: 1.2, len: 1.9 } },
      { cap: 'Turn your back to the net', txt: 'Turn your shoulders, point your elbow at the shuttle and bring your thumb up the flat of the handle.', dur: 0.9, hold: 2.2,
        A: s(-1.7, 3.6, 'backhandReady', 15) },
      { cap: 'Elbow first, then snap', txt: 'The elbow leads. Straighten the arm and flick the wrist, with a push from the thumb.', dur: 0.6, hold: 2.0,
        A: s(-1.9, 3.6, 'backhandHit', 20), B: { pose: 'ready' },
        shuttle: { from: 'A.racket', to: [0.2, 0.03, -5.7], apex: 4.2, len: 2.0, ease: 1 } },
      { cap: 'Back to base', txt: 'Come back to the middle. Backhands feel strange at first: practise slowly.', dur: 1.0, hold: 2.2, A: s(0, BASE_Z, 'ready') },
    ],
  },

  // ------------------------------------------------------------------ SERVE
  {
    id: 'serve', title: 'The serve', cam: { at: 'A', d: 4.8, az: 118, el: 10 },
    blurb: 'Every rally starts with a serve. Learn the low serve, with the shuttle hit below your waist.',
    actors: pick('A', 'B'),
    init: { A: s(1.1, 2.5, 'ready'), B: f(-1.1, -2.6, 'ready'), shuttle: [0.8, 1.05, 2.0] },
    steps: [
      { cap: 'Start in the right box', txt: 'Stand just behind the short service line. With a score of 0 or any even number, serve from the right box.', dur: 0.9, hold: 3.0,
        cam: { at: [0, 0, 1], d: 16, az: 0, el: 56 },
        marks: [{ t: 'zone', x0: 0, z0: 1.98, x1: 3.05, z1: 5.94, c: C.good, o: 0.35, label: 'Your box', ls: 0.4 }, { t: 'zone', x0: -3.05, z0: -5.94, x1: 0, z1: -1.98, c: C.out, o: 0.35, label: 'Their box', ls: 0.4 }] },
      { cap: 'Set up', txt: 'Left foot in front. Hold the shuttle by its feathers in your left hand, out in front. Racket back, low.', dur: 1.0, hold: 3.0,
        A: s(1.1, 2.4, 'serveSet', -6), cam: { at: 'A', d: 4.0, az: 120, el: 10 }, shuttle: { from: [0.85, 1.0, 1.95], to: [0.85, 1.0, 1.95], apex: 0, len: 0.1, t: 0 } },
      { cap: 'Hit below your waist', txt: 'The shuttle must be hit below your waist (the red ring). Swing the racket forward and up, smoothly.', dur: 0.6, hold: 1.6,
        A: s(1.1, 2.4, 'serveHit', -4),
        shuttle: { from: 'A.racket', to: [-1.2, 0.03, -2.4], apex: 0.8, len: 1.4, ease: 1 },
        marks: [{ t: 'ring', x: 1.1, y: 0.95, z: 2.3, r: 0.55, c: C.out, label: 'Waist line', ls: 0.34 }] },
      { cap: 'Over the net, diagonally', txt: 'Aim across to the box diagonally opposite. A low serve just clears the net and drops near the short line.', dur: 0.6, hold: 3.0,
        A: s(1.1, 2.4, 'serveFollow', -4), cam: { at: [0, 0, 0], d: 21, az: 0, el: 52 },
        marks: [{ t: 'arrow', pts: [[0.9, 2.3], [-1.1, -2.4]], c: C.out, y: 0.5, w: 0.1 }, { t: 'zone', x0: -3.05, z0: -5.94, x1: 0, z1: -1.98, c: C.good, o: 0.35 }] },
      { cap: 'High serve (singles)', txt: 'In singles you can also serve high and deep, to push the opponent to the back line.', dur: 0.7, hold: 3.0,
        A: s(1.1, 2.4, 'serveFollow', -4), shuttle: { from: [0.8, 0.9, 2.0], to: [-0.9, 0.03, -6.0], apex: 7.0, len: 2.2, t: 0.2 }, cam: { at: [0, 0, 0], d: 21, az: 0, el: 52 } },
    ],
  },

  // ------------------------------------------------------------------ SINGLES
  {
    id: 'singles', title: 'Singles tactics', cam: { at: [0, 0, 0], d: 21, az: 0, el: 52 },
    blurb: 'One against one: use the whole court, and always return to base.',
    actors: pick('A', 'B'),
    init: { A: s(0, BASE_Z, 'ready'), B: f(0, -BASE_Z, 'ready') },
    steps: [
      { cap: 'Use the narrow court', txt: 'In singles the side alleys are out. Your job is to cover the whole long, narrow court.', dur: 0.6, hold: 2.6,
        marks: [{ t: 'zone', x0: -2.59, z0: -6.7, x1: 2.59, z1: 6.7, c: C.blue, o: 0.25 }, { t: 'disc', x: 0, z: BASE_Z, r: 0.4, c: C.gold, label: 'Base', ly: 0.8 }] },
      { cap: 'Back, then front', txt: 'Hit a deep clear, then a drop. The opponent has to run back and then forward, and gets tired.', dur: 0.8, hold: 3.0,
        marks: [{ t: 'arrow', pts: [[0.5, 5.3], [-1.2, -5.8]], c: C.blue, y: 0.3, label: '1 Clear', ly: 0.5 }, { t: 'arrow', pts: [[-1.0, 4.6], [1.5, -1.3]], c: C.out, y: 0.3, label: '2 Drop', ly: 0.5 }] },
      { cap: 'Left, then right', txt: 'Send the shuttle to one corner, then the opposite corner. A tired, stretched opponent makes mistakes.', dur: 0.6, hold: 3.0,
        marks: [{ t: 'arrow', pts: [[0, 4.0], [-2.3, -5.5]], c: C.blue, y: 0.3 }, { t: 'arrow', pts: [[-0.3, 4.0], [2.3, -5.5]], c: C.out, y: 0.3 }] },
      { cap: 'Always come back to base', txt: 'The base is the middle of your court. From there, you can reach every corner in about the same time.', dur: 0.8, hold: 3.0,
        marks: [{ t: 'disc', x: 0, z: BASE_Z, r: 0.4, c: C.gold, label: 'Your base', ly: 0.8 }, { t: 'disc', x: 0, z: -BASE_Z, r: 0.4, c: C.gold, label: 'Their base', ly: 0.8 }] },
    ],
  },

  // ------------------------------------------------------------------ DOUBLES ATTACK
  {
    id: 'dattack', title: 'Doubles: attack (front and back)', cam: { at: [0, 0, 2.6], d: 14.5, az: 0, el: 56 },
    blurb: 'When your side is hitting down, one partner plays at the net and the other behind.',
    actors: pick('A', 'A2', 'B', 'B2'),
    init: { A: s(1.2, 4.8, 'trophy', -15), A2: s(-1.2, 2.4, 'netReady'), B: f(1.2, -3.8, 'ready'), B2: f(-1.2, -3.8, 'ready'), shuttle: [1.0, 3.0, 4.6] },
    steps: [
      { cap: 'Doubles court is wide', txt: 'In doubles the side alleys are in, and you share the court with your partner.', dur: 0.6, hold: 2.4,
        marks: [{ t: 'zone', x0: -3.05, z0: 0, x1: 3.05, z1: 6.7, c: C.blue, o: 0.18 }] },
      { cap: 'One up, one back', txt: 'To attack: one partner stands at the net, the other plays at the back and smashes or drops.', dur: 0.8, hold: 3.0,
        marks: [{ t: 'label', text: 'Net player', x: -1.2, y: 2.2, z: 2.4, s: 0.4 }, { t: 'label', text: 'Back player', x: 1.2, y: 2.2, z: 4.8, s: 0.4 }] },
      { cap: 'The back player smashes', txt: 'The partner at the back hits a steep smash or a sharp drop.', dur: 0.8, hold: 1.4,
        A: { pose: 'smashHit' }, shuttle: { from: 'A.racket', to: [-0.2, 1.0, -3.4], apex: 0.0, len: 0.8, ease: 1 } },
      { cap: 'The net player pounces', txt: 'The partner at the net looks for a weak reply and kills it. Stay ready, racket up. Never turn your back.', dur: 0.9, hold: 2.6,
        A2: s(-0.8, 1.7, 'netKill', 5), B: { pose: 'block' }, B2: { pose: 'ready' }, shuttle: { from: 'B.racket', to: [-0.9, 1.9, 1.2], apex: 0.4, len: 0.9, t: 0.1 } },
    ],
  },

  // ------------------------------------------------------------------ DOUBLES DEFENCE
  {
    id: 'ddefence', title: 'Doubles: defence (side by side)', cam: { at: [0, 0, 2.6], d: 14.5, az: 0, el: 56 },
    blurb: 'When the opponents attack, stand side by side and each cover your own half.',
    actors: pick('A', 'A2', 'B', 'B2'),
    init: { A: s(1.5, 3.8, 'ready'), A2: s(-1.5, 3.8, 'ready'), B: f(1.2, -4.8, 'trophy'), B2: f(-1.2, -2.2, 'netReady'), shuttle: [1.0, 3.0, -4.6] },
    steps: [
      { cap: 'Defend side by side', txt: 'When the opponents attack you stand side by side. Each player covers one half of the court.', dur: 0.8, hold: 3.0,
        marks: [{ t: 'zone', x0: 0, z0: 0, x1: 3.05, z1: 6.7, c: C.good, o: 0.22, label: 'You', ls: 0.4 }, { t: 'zone', x0: -3.05, z0: 0, x1: 0, z1: 6.7, c: C.blue, o: 0.22, label: 'Partner', ls: 0.4 }] },
      { cap: 'Low, wide, racket out', txt: 'Bend your knees, racket out in front. A short block is better than a big swing.', dur: 0.8, hold: 2.0,
        A: { pose: 'block' }, A2: { pose: 'block' }, B: { pose: 'smashHit' }, shuttle: { from: 'B.racket', to: [1.6, 0.9, 3.9], apex: 0, len: 0.85, ease: 1 } },
      { cap: 'Block it soft', txt: 'Block the smash so the shuttle drops just over the net, or lift it high to the back.', dur: 0.5, hold: 2.2,
        A: s(1.5, 3.3, 'block', 0), B2: { pose: 'netKill' }, shuttle: { from: 'A.racket', to: [0.8, 0.03, -1.0], apex: 0.6, len: 1.2, t: 0 } },
      { cap: 'Talk to your partner', txt: 'Call "mine" or "yours" for shots down the middle. Decide before the game who takes them.', dur: 0.8, hold: 3.0,
        marks: [{ t: 'zone', x0: -0.6, z0: 1.0, x1: 0.6, z1: 6.7, c: C.gold, o: 0.4, label: 'Middle: call it!', ls: 0.4 }] },
    ],
  },

  // ------------------------------------------------------------------ DOUBLES ROTATION
  {
    id: 'drotate', title: 'Doubles: switching positions', cam: { at: [0, 0, 2.6], d: 14.5, az: 0, el: 56 },
    blurb: 'Move between attack and defence together, like a pair of dancers.',
    actors: pick('A', 'A2'),
    init: { A: s(1.5, 4.8, 'ready'), A2: s(-1.5, 2.2, 'netReady') },
    steps: [
      { cap: 'Attack: front and back', txt: 'You hit down, your partner covers the net.', dur: 0.8, hold: 2.6,
        marks: [{ t: 'label', text: 'Attack', x: 0, y: 2.4, z: 3.4, s: 0.5 }] },
      { cap: 'Shuttle goes up? Change to defence', txt: 'If your side has to lift the shuttle, move side by side.', dur: 1.2, hold: 2.6,
        A: s(1.5, 3.8, 'block'), A2: s(-1.5, 3.8, 'block'),
        marks: [{ t: 'arrow', pts: [[1.5, 4.7], [1.5, 3.9]], c: C.out, w: 0.1 }, { t: 'arrow', pts: [[-1.5, 2.3], [-1.5, 3.7]], c: C.out, w: 0.1 }, { t: 'label', text: 'Defence', x: 0, y: 2.4, z: 3.4, s: 0.5 }] },
      { cap: 'Opponents lift? Change to attack', txt: 'When the opponents hit the shuttle up, one player drops to the front and one to the back.', dur: 1.2, hold: 2.6,
        A: s(1.5, 4.8, 'ready'), A2: s(-1.5, 2.2, 'netReady'),
        marks: [{ t: 'arrow', pts: [[1.5, 3.9], [1.5, 4.7]], c: C.good, w: 0.1 }, { t: 'arrow', pts: [[-1.5, 3.7], [-1.5, 2.3]], c: C.good, w: 0.1 }, { t: 'label', text: 'Attack', x: 0, y: 2.4, z: 3.4, s: 0.5 }] },
      { cap: 'Move together', txt: 'Move as a team. Never leave a big gap between you and your partner.', dur: 0.8, hold: 2.8,
        marks: [{ t: 'arrow', pts: [[-1.4, 3.4], [1.4, 3.4]], c: C.gold, y: 0.3, label: 'Stay close', ly: 0.5 }] },
    ],
  },

  // ------------------------------------------------------------------ SCORING & SERVICE COURT
  {
    id: 'scoring', title: 'Scoring and which box to serve from', cam: { at: [0, 0, 0.6], d: 14.5, az: 0, el: 56 },
    blurb: 'Every rally scores a point. Even score: serve from the right. Odd score: serve from the left.',
    actors: pick('A', 'B'),
    init: { A: s(1.2, 2.5, 'ready'), B: f(-1.2, -2.5, 'ready') },
    steps: [
      { cap: '0–0: serve from the right', txt: 'The first player to 21 points wins a game. At 0 (even) the server stands in the right box.', dur: 0.8, hold: 3.0,
        marks: [{ t: 'label', text: 'Score 0–0 · even → RIGHT', x: 0, y: 2.2, z: 0, s: 0.5 }, { t: 'zone', x0: 0, z0: 1.98, x1: 3.05, z1: 5.94, c: C.good, o: 0.28 }, { t: 'zone', x0: -3.05, z0: -5.94, x1: 0, z1: -1.98, c: C.out, o: 0.28 }] },
      { cap: 'Win the rally, win the point', txt: 'You win the rally and score 1. Odd score: now you serve from the LEFT box.', dur: 1.1, hold: 3.0,
        A: s(-1.2, 2.5, 'ready'), B: f(1.2, -2.5, 'ready'),
        marks: [{ t: 'label', text: 'Score 1–0 · odd → LEFT', x: 0, y: 2.2, z: 0, s: 0.5 }, { t: 'zone', x0: -3.05, z0: 1.98, x1: 0, z1: 5.94, c: C.good, o: 0.28 }, { t: 'zone', x0: 0, z0: -5.94, x1: 3.05, z1: -1.98, c: C.out, o: 0.28 }] },
      { cap: '2–0: back to the right', txt: 'Another point. Even again, so you serve from the RIGHT.', dur: 1.1, hold: 3.0,
        A: s(1.2, 2.5, 'ready'), B: f(-1.2, -2.5, 'ready'),
        marks: [{ t: 'label', text: 'Score 2–0 · even → RIGHT', x: 0, y: 2.2, z: 0, s: 0.5 }, { t: 'zone', x0: 0, z0: 1.98, x1: 3.05, z1: 5.94, c: C.good, o: 0.28 }, { t: 'zone', x0: -3.05, z0: -5.94, x1: 0, z1: -1.98, c: C.out, o: 0.28 }] },
      { cap: 'Lose the rally: the other side serves', txt: 'If the opponent wins the rally, they score a point and it is their serve. They use their own score: odd means left.', dur: 1.1, hold: 3.2,
        marks: [{ t: 'label', text: 'Opponent 1 · odd → their LEFT', x: 0, y: 2.2, z: 0, s: 0.5 }, { t: 'zone', x0: 0, z0: -5.94, x1: 3.05, z1: -1.98, c: C.out, o: 0.28 }, { t: 'zone', x0: -3.05, z0: 1.98, x1: 0, z1: 5.94, c: C.good, o: 0.28 }],
        A: s(-1.2, 2.5, 'ready'), B: f(1.2, -2.5, 'ready') },
      { cap: 'Win by 2, up to 30', txt: 'If it reaches 20–20, keep playing until someone is 2 points ahead. At 29–29, the next point wins.', dur: 0.6, hold: 3.2,
        marks: [{ t: 'label', text: '20–20: win by 2 · 29–29: next point wins', x: 0, y: 2.2, z: 0, s: 0.46 }] },
    ],
  },

  // ------------------------------------------------------------------ FAULTS
  {
    id: 'faults', title: 'Common faults', cam: { at: [0, 0.9, 2.2], d: 8.5, az: 30, el: 16 },
    blurb: 'Things that lose a point. Learn them early so that games stay fair and fun.',
    actors: pick('A', 'B'),
    init: { A: s(0.8, 1.2, 'netReady'), B: f(-0.8, -4.2, 'ready'), shuttle: [-1.4, 3.0, -2.0] },
    steps: [
      { cap: 'Do not touch the net', txt: 'Touching the net with your racket, body or clothes, while the shuttle is in play, is a fault.', dur: 0.9, hold: 2.8,
        A: { x: 0.4, z: 0.05, pose: 'netKill', face: 0 },
        marks: [{ t: 'label', text: 'Net touch = fault', x: 0.4, y: 2.2, z: 0, s: 0.46, bg: 'rgba(200,50,30,.92)' }] },
      { cap: 'Out is out, on the line is in', txt: 'If the shuttle lands outside the lines, it is out. A shuttle that touches the line is in.', dur: 1.4, hold: 2.4,
        A: s(0.8, 3.4, 'ready'), cam: { at: [1.5, 0, -2], d: 9, az: 25, el: 38 },
        shuttle: { from: [2.1, 1.8, -2.0], to: [2.9, 0.04, -3.4], apex: 0.6, len: 1.1 },
        marks: [{ t: 'zone', x0: 2.59, z0: -6.7, x1: 3.05, z1: 6.7, c: C.gold, o: 0.4 }, { t: 'label', text: 'Singles: OUT · Doubles: IN', x: 2.9, y: 1.2, z: -3.4, s: 0.44 }] },
      { cap: 'Serve below your waist', txt: 'On the serve, the shuttle must be hit below your waist. Hitting above is a fault.', dur: 0.9, hold: 3.0,
        A: s(1.1, 2.4, 'serveHit'), cam: { at: 'A', d: 4.2, az: 110, el: 10 },
        shuttle: { from: [0.9, 1.4, 1.9], to: [0.9, 1.4, 1.9], apex: 0, len: 0.1, t: 0 },
        marks: [{ t: 'ring', x: 1.1, y: 0.95, z: 2.3, r: 0.55, c: C.out, label: 'Waist line', ls: 0.34 }, { t: 'label', text: 'Too high = fault', x: 0.85, y: 2.5, z: 1.95, s: 0.42, bg: 'rgba(200,50,30,.92)' }] },
      { cap: 'Do not hit it twice', txt: 'Hit the shuttle once, then let your partner or the opponent hit. Do not carry or sling the shuttle on your racket.', dur: 0.8, hold: 2.8,
        A: s(0.8, 3.4, 'ready'), cam: { at: [0, 0.9, 2.2], d: 8.5, az: 30, el: 16 },
        marks: [{ t: 'label', text: 'One hit only. No carrying, no double hits', x: 0, y: 2.2, z: 2.6, s: 0.44 }] },
    ],
  },

  // ------------------------------------------------------------------ WARM-UP
  {
    id: 'warmup', title: 'Warm-up moves', cam: { at: [0, 0.8, 3.4], d: 5.4, az: 20, el: 8 },
    blurb: 'A ten-minute warm-up keeps young muscles safe and the brain switched on.',
    actors: pick('A'),
    init: { A: s(0, 3.4, 'relaxed') },
    steps: [
      { cap: 'Jog and high knees', txt: 'Jog lightly, then lift your knees high for 20 seconds.', dur: 0.4, hold: 0.45, A: { pose: 'highKnee' } },
      { cap: 'Jog and high knees', txt: 'Alternate knees, pump your arms.', dur: 0.4, hold: 0.45, A: { pose: 'highKneeL' } },
      { cap: 'Jumping jacks', txt: '20 jumping jacks, light and bouncy.', dur: 0.4, hold: 1.0, A: { pose: 'jackOpen' } },
      { cap: 'Arm circles', txt: 'Big slow circles forwards and then backwards, 10 each way. Wake up the shoulders.', dur: 0.8, hold: 1.6, A: { pose: 'armsSide' } },
      { cap: 'Torso twists', txt: 'Turn your body gently left and right, arms out, 10 times.', dur: 0.9, hold: 1.2, A: { pose: 'twistStretch' } },
      { cap: 'Lunge walk', txt: 'Big steps with the knee bending to 90 degrees, arms up. 5 steps each leg.', dur: 0.9, hold: 1.4, A: { pose: 'lungeWalk' } },
      { cap: 'Quad stretch', txt: 'Hold your foot behind you for 15 seconds each leg. Stay tall and balanced.', dur: 0.9, hold: 2.0, A: { pose: 'quadStretch' } },
      { cap: 'Shadow swings', txt: 'Slow shadow swings with the racket: the clear, then the drop. Get the rhythm.', dur: 0.9, hold: 1.2, A: { pose: 'trophy' } },
      { cap: 'Shadow swings', txt: 'Then a little faster. Now you are ready to play.', dur: 0.6, hold: 1.4, A: { pose: 'overheadHit' } },
    ],
  },

  // ------------------------------------------------------------------ PARENT FEED
  {
    id: 'feed', title: 'Feeding shuttles (parent)', cam: { at: [0, 1.0, 1.6], d: 9.5, az: 70, el: 14 },
    blurb: 'How a parent can feed easy shuttles by hand, so the child can practise a stroke again and again.',
    actors: pick('A', 'P'),
    init: { A: s(0.6, 4.5, 'ready'), P: f(0.5, -0.9, 'feed'), shuttle: [0.5, 1.15, -1.1] },
    steps: [
      { cap: 'Stand at the net', txt: 'The parent stands near the net with a tube of shuttles. The child stands at the base.', dur: 0.8, hold: 2.4 },
      { cap: 'Toss it high and soft', txt: 'Toss the shuttle high and a little in front of the child, so it floats at the same spot every time.', dur: 0.8, hold: 1.0,
        shuttle: { from: [0.5, 1.15, -1.1], to: [0.9, 2.2, 4.4], apex: 3.2, len: 2.2 }, P: { pose: 'point' } },
      { cap: 'The child hits and returns', txt: 'The child hits, steps back to base, and gets ready. Feed the next one only when they are ready.', dur: 0.9, hold: 2.4,
        A: s(0.9, 4.5, 'overheadHit', 0), P: { pose: 'feed' },
        shuttle: { from: 'A.racket', to: [0, 0.03, -5.8], apex: 6.5, len: 2.4, t: 0.9 } },
      { cap: 'Count and celebrate', txt: 'Count good hits out loud. "Seven in a row" is a goal. Cheer for effort, not only for results.', dur: 0.9, hold: 2.6,
        A: s(0.6, 4.5, 'ready'), P: { pose: 'celebrate' } },
    ],
  },

  // ------------------------------------------------------------------ SPACE / SETUP
  {
    id: 'space', title: 'Setting up in a small space', cam: { at: [0, 0, 2.6], d: 14.5, az: 0, el: 56 },
    blurb: 'No full-size court? Mark a mini court with tape and use a lower net.',
    actors: pick('A'),
    init: { A: s(0, BASE_Z, 'ready') },
    steps: [
      { cap: 'A full court', txt: 'A full court needs about 13.4 × 6.1 m, plus room to run around and a high ceiling (over 6 m is plenty for kids).', dur: 0.6, hold: 3.0,
        marks: [{ t: 'label', text: '13.4 m × 6.1 m', x: 0, y: 1.2, z: 0, s: 0.5 }] },
      { cap: 'A mini court', txt: 'Use tape to mark a smaller court, for example 9 m × 4 m, for children under 9.', dur: 0.8, hold: 3.0,
        marks: [{ t: 'zone', x0: -2.0, z0: -4.5, x1: 2.0, z1: 4.5, c: C.gold, o: 0.35, label: 'Mini court 9 × 4 m', ls: 0.44 }] },
      { cap: 'No net? Make one', txt: 'Tie a rope or string between two chairs or poles. Use about 1.3 m for children under 9, and 1.55 m for older ones.', dur: 0.8, hold: 3.2,
        cam: { at: [0, 0.9, 1.5], d: 9, az: 50, el: 12 }, marks: [{ t: 'label', text: '1.3 m for the little ones', x: 0, y: 1.9, z: 0, s: 0.46 }] },
      { cap: 'Low ceiling? Play low', txt: 'In a low hall, keep to drops, drives and net shots, and play clears gently or skip them.', dur: 0.7, hold: 3.0,
        A: s(0, BASE_Z, 'netReady'), cam: { at: [0, 1.2, 0], d: 14, az: 90, el: 6 },
        marks: [{ t: 'ring', x: 0, y: 3.0, z: 3.4, r: 0.6, c: C.out, label: 'Ceiling is close', ls: 0.36 }] },
    ],
  },
];

export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
