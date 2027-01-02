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

// the back-court jump: push off the back foot, hit at the top, the legs swap in the air (a small scissor kick)
const over = (h, hit = 'overheadHit', more = {}) => ({ jump: { h, off: 'R', land: 'L', load: ['trophy', { lean: -2 }], air: 'racketDrop', hit, hitAt: 0.5, loadTime: 0.26, ...more } });
const hop = (h = 0.05) => ({ jump: { h, air: 'split', loadTime: 0.16, rise: 0.2 } });   // the split step: a tiny hop, land on both feet
// the racket held up in front to look at the hand: handshake grip, thumb grip, and the loose moment between them
const SHOW = { rr: [-0.1, 1, -0.16], rn: 'show', ru: [0.42, -0.84, -0.3], rf: [-0.18, 0.5, -0.85], lean: 4 };
const FH_SHOW = ['ready', SHOW], BH_SHOW = ['ready', { ...SHOW, gr: 1 }], ROLL = ['ready', { ...SHOW, gr: 0.5, gl: 1 }];
const BH_HAND = { title: 'Thumb grip', lit: 'flat', note: 'Thumb pushes', az: 24, el: 8 }, FH_HAND = { title: 'Handshake grip', lit: 'edge', note: 'Loose fingers, V on top', az: 74, el: 18 };
const BASE_Z = 3.4;
const C = { out: '#ff5a36', good: '#1fa64a', blue: '#2b6cb0', gold: '#ffd23f', purple: '#8e5bd6' };

// ---- footwork: the corners (where the racket reaches, so a little beyond the feet), and the parts every trip shares
const CORNERS = { fr: ['Front right', 1.75, 1.45], fl: ['Front left', -1.75, 1.45], rs: ['Right side', 1.95, 3.2], ls: ['Left side', -1.85, 3.0], br: ['Back right', 1.35, 5.3], bl: ['Back left', -1.2, 5.15] };
const corner = (k, name = false) => ({ t: 'disc', x: CORNERS[k][1], z: CORNERS[k][2], r: 0.24, c: C.out, ...(name ? { label: CORNERS[k][0], ly: 0.45, ls: 0.24 } : {}) });
const BASE = () => ({ t: 'disc', x: 0, z: BASE_Z, r: 0.45, c: C.gold });
const SPLIT = () => ({ tag: 'Hop', ...hop(0.04), to: {}, rest: 0.05, say: { load: 'Ready at base', air: 'Tiny hop as they hit', land: 'BOTH feet land: ready to push' } });
const HOME = (a, b, c, u = 0.5) => ({ tag: 'Home', to: s(0, BASE_Z, 'ready'), rest: 0.4, feet: [{ f: 'R', say: a, u }, { f: 'L', say: b }, { f: 'R', say: c }] });
const SCISSOR = (to) => ({ tag: 'Jump', ...over(0.1), to, rest: 0.1, say: { load: 'Push off the RIGHT foot', air: 'Hit at the top, legs swap', first: 'behind you', second: 'in front' } });
const SIDE = ['sideReach', { rth: [0.72, -0.62, -0.3], rsh: [0.5, -0.83, 0.22], lth: [-0.5, -0.8, -0.3], lsh: [-0.34, -0.8, 0.45], lean: 14, rfy: -28, lfy: 6 }]; // a wide side lunge on the right foot
const LOAD = ['trophy', { rth: [0.6, -0.76, -0.12], rsh: [0.3, -0.93, 0.22], lth: [-0.6, -0.76, -0.18], lsh: [-0.35, -0.92, 0.2] }]; // side-on, feet wide, ready to jump off the right foot

// the same words for the same feet in every stroke
const FEET_R = { on: 'feet', title: 'Feet from behind', note: 'Blue = RIGHT, orange = LEFT' }, FEET_L = { ...FEET_R, side: 'left' };
const LEGS_SWAP = [{ f: 'L', say: 'lands first, behind you' }, { f: 'R', say: 'lands in front' }];
const HOME3 = [{ f: 'R', n: 1, say: 'forward', u: 0.4 }, { f: 'L', n: 2, say: 'steps past it' }, { f: 'R', n: 3, say: 'comes level' }];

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
    id: 'grip', title: 'Grip and racket', cam: { at: [0.1, 0.92, 3.3], d: 3, az: 172, el: 6 },
    blurb: 'The handshake grip, the thumb grip for backhands, how to change between them, and a loose, quick hand.',
    actors: pick('A'),
    init: { A: s(0, 3.4, 'relaxed') },
    again: { cap: 'Change the grip, again and again', reps: 5, slowRate: 0.4, txt: 'Handshake, roll, thumb up, roll back. The fingers turn the handle; the arm hardly moves. Slowly first, then at real speed. Do it 10 times without looking.', steps: [
      { A: { pose: FH_SHOW }, dur: 0.5, hold: 0.5, say: 'Handshake: V on top', hand: { title: 'Handshake grip', lit: 'edge', note: 'V on the green edge', az: 62, el: 14, big: true } },
      { A: { pose: BH_SHOW, via: [{ at: 0.45, pose: ROLL }] }, dur: 0.5, hold: 0.5, say: 'Loosen, roll, thumb flat', hand: { title: 'Thumb grip', lit: 'flat', note: 'Thumb on the green side', az: 62, el: 14, big: true } },
    ] },
    steps: [
      { cap: 'Shake hands with the racket', txt: 'Hold the racket by its neck with your other hand, edge up, like a knife. Now shake hands with the handle, and let your fingers close round it.', dur: 0.9, hold: 3.0,
        A: { pose: FH_SHOW }, hand: { title: 'Handshake grip', note: 'Fingers go round the handle', az: 215, el: 8, big: true } },
      { cap: 'Find the V', txt: 'Your thumb and first finger make a V. It sits on the narrow top edge of the handle (green), in line with the edge of the racket head. The thumb rests across, next to the middle finger.', dur: 0.5, hold: 3.4,
        A: { pose: FH_SHOW }, hand: { title: 'V on the top edge', lit: 'edge', note: '✓ V on the green edge', az: 74, el: 18, big: true } },
      { cap: '✗ Not like this: the frying pan', txt: 'If you pick the racket up flat, like a pan, the V slides off the top edge. Then you can only pat the shuttle in front of you, and the arm cannot turn.', dur: 0.7, hold: 3.0, bad: true, say: 'V on the wide side',
        A: { pose: ['ready', { ...SHOW, gp: -62 }] }, hand: { title: 'Frying pan grip', lit: 'edge', bad: true, note: 'V has left the top edge', az: 74, el: 18, big: true } },
      { cap: 'Backhand: thumb on the wide side', txt: 'For shots on your left, loosen your fingers, roll the handle a little and put your thumb flat on the wide side (green). The thumb pushes the racket.', dur: 1.0, hold: 3.4,
        A: { pose: BH_SHOW, via: [{ at: 0.5, pose: ROLL }] }, hand: { title: 'Thumb grip', lit: 'flat', note: '✓ Thumb flat on the green side', az: 24, el: 8, big: true } },
      { cap: 'Loose, then tight, then loose', txt: 'Hold the racket like a small bird: loose between shots. Squeeze quickly at the moment you hit, then relax again. Keep a small gap between the handle and your palm.', dur: 2.6, hold: 1.6,
        A: { pose: ['ready', { ...SHOW, gl: 1 }], via: [{ at: 0.2, pose: ['ready', { ...SHOW, gl: 1 }] }, { at: 0.3, pose: FH_SHOW }, { at: 0.42, pose: FH_SHOW }, { at: 0.55, pose: ['ready', { ...SHOW, gl: 1 }] }, { at: 0.72, pose: ['ready', { ...SHOW, gl: 1 }] }, { at: 0.8, pose: FH_SHOW }, { at: 0.9, pose: FH_SHOW }] }, hand: { title: 'Loose → squeeze → loose', az: 215, el: 8, big: true } },
    ],
  },

  // ------------------------------------------------------------------ READY / SPLIT STEP
  {
    id: 'ready', title: 'Ready position and split step', cam: { at: 'A', d: 4.2, az: 115, el: 8 },
    blurb: 'How to stand while you wait, and the tiny hop that makes every first step faster.',
    actors: pick('A', 'B'),
    init: { A: s(0, BASE_Z, 'relaxed'), B: f(0, -4.4, 'ready'), shuttle: [0.15, 1.2, -4.3] },
    again: { cap: 'Hop and go, again', txt: 'Hop as they hit, land, push off, hit, go home. Once slowly, then at real speed. The hop is tiny.', cam: { at: [0.6, 0.8, 3.3], d: 4.6, az: 25, el: 8 }, steps: [
      { A: s(0, BASE_Z, 'ready'), B: f(0, -4.4, 'trophy'), dur: 0.5, hold: 0.3, say: 'Ready' },
      { A: { ...s(0, BASE_Z, 'ready'), ...hop() }, B: { pose: 'overheadHit' }, hold: 0.02, say: 'They hit: hop, land, bend', shuttle: { from: 'B.racket', to: 'A.racket', el: 26 } },
      { A: { ...s(0.98, 3.3, SIDE, -12), lead: 'R', n: 3 }, B: { pose: 'ready' }, dur: 0.6, hold: 0.15, say: 'Push off and reach', shuttle: { from: 'A.racket', to: [-0.4, 0.03, -4.6], el: 24, len: 1.3 } },
      { A: s(0, BASE_Z, 'ready'), dur: 0.85, hold: 0.35, say: 'Back to base' },
    ] },
    steps: [
      { cap: 'Ready stance', txt: 'Feet a little wider than your shoulders. Knees soft. Weight on the balls of your feet, like a goalkeeper.', dur: 1.0, hold: 2.8,
        A: { pose: 'ready' } },
      { cap: 'Racket up, head up', txt: 'Racket in front of your chest. Other arm out for balance. Eyes on the shuttle, not on the floor.', dur: 0.6, hold: 2.8, cam: { at: 'A', d: 3.1, az: 155, el: 6 } },
      { cap: 'Wait at your base', txt: 'After every shot, come back to the middle of your court. This spot is called your base.', dur: 0.6, hold: 2.8, cam: { at: [0, 0, 2.2], d: 13, az: 0, el: 60 },
        marks: [{ t: 'disc', x: 0, z: BASE_Z, r: 0.45, c: C.gold, label: 'Base', ly: 0.8 }] },
      { cap: 'Split step: hop as they hit', txt: 'Just as the opponent hits, give a tiny hop. Land on BOTH feet together when they have hit, so you can push either way.', foot: { f: 'B', say: 'tiny hop, land together' }, dur: 0.9, hold: 0.5, cam: { at: 'A', d: 5.5, az: 30, el: 8 },
        B: { pose: 'overheadHit' }, A: { pose: 'ready', ...hop() },
        shuttle: { from: 'B.racket', to: 'A.racket@5', el: 28 } },
      { cap: 'Push off to the shuttle', txt: 'For a shuttle on your right: 1 RIGHT foot out to the side, 2 LEFT foot closes up to it, 3 RIGHT foot out wide and reach. The feet never cross.', dur: 3, hold: 1.4, cam: { at: [0.5, 0.6, 3.3], d: 5.6, az: 0, el: 30 },
        foot: [{ f: 'R', n: 1, say: 'out to the side', u: 0.44 }, { f: 'L', n: 2, say: 'closes up' }, { f: 'R', n: 3, say: 'out wide, reach', heel: true }], hand: FEET_L,
        A: s(0.98, 3.3, SIDE, -12), B: { pose: 'ready' },
        shuttle: { from: 'A.racket', to: [-0.4, 0.03, -4.6], el: 24, len: 1.5 } },
      { cap: 'Hit, then go back to base', txt: 'Hit, then go back to your base straight away: 1 RIGHT foot pushes back in, 2 LEFT foot steps out to the left, 3 RIGHT foot closes, and you are ready again.', dur: 3, hold: 2.0, cam: { at: [0.3, 0.6, 3.3], d: 6, az: 0, el: 30 },
        foot: [{ f: 'R', n: 1, say: 'pushes back in', u: 0.48 }, { f: 'L', n: 2, say: 'steps out to the left' }, { f: 'R', n: 3, say: 'closes, ready' }], hand: { ...FEET_L, far: true },
        A: { x: 0, z: BASE_Z, pose: 'ready' },
        marks: [{ t: 'disc', x: 0, z: BASE_Z, r: 0.45, c: C.gold }] },
    ],
  },

  // ------------------------------------------------------------------ FOOTWORK
  // For a RIGHT-handed player (a left-hander mirrors everything). Every trip: split step, three steps out, the shot, three steps home.
  // R and L below are the player's own feet. The order, the prints, the captions and the text are checked against each other in tests/feet.mjs.
  {
    id: 'footwork', title: 'Footwork: six corners', cam: { at: [0, 0.55, 3.2], d: 5.6, az: 0, el: 32 },
    blurb: 'From base to each corner and home again, one foot at a time. Blue shoe = RIGHT foot, orange shoe = LEFT foot. Shown for a right-handed player.',
    actors: pick('A'),
    init: { A: s(0, BASE_Z, 'ready') },
    steps: [
      { cap: 'Blue is RIGHT, orange is LEFT', txt: 'The RIGHT shoe is blue and its prints say R. The LEFT shoe is orange and its prints say L. You see the player from behind, so their right is your right. This is for a right-handed player: if you hold the racket in your LEFT hand, swap every left and right.', dur: 1.6, hold: 3.4,
        A: { pose: 'ready' }, foot: [{ f: 'L', say: 'orange shoe, print L', still: true, t: 0.5 }, { f: 'R', say: 'blue shoe, print R', still: true, t: 1 }] },
      { cap: 'Six corners around your base', txt: 'The gold spot is your base. Every trip starts there and ends there. The corners are called front right, front left, right side, left side, back right and back left.', dur: 0.8, hold: 3.4, cam: { at: [0, 0, 3.3], d: 8.4, az: 0, el: 50 },
        marks: [BASE(), ...Object.keys(CORNERS).map((k) => corner(k, true))] },
      { cap: 'Front right: RIGHT, LEFT, RIGHT lunge', txt: 'Hop first. 1: RIGHT foot, a small step. 2: LEFT foot steps past it. 3: RIGHT foot, a long lunge. The heel lands first, the toes point at the corner, and the knee bends over the foot. Hit. Then home: 1 RIGHT foot pushes back, 2 LEFT foot steps back, 3 RIGHT foot comes level.',
        marks: [BASE(), corner('fr')], walk: { legs: [SPLIT(), { tag: 'Go', hit: 'Reach and hit', to: s(1.28, 2.1, 'lungeFwd', -35), rest: 0.4, turned: 1.6, feet: [{ f: 'R', say: 'small step', u: 0.3 }, { f: 'L', say: 'steps past it' }, { f: 'R', say: 'long lunge, heel first', heel: true, big: true }] }, HOME('pushes back', 'steps back', 'comes level', 0.64)] } },
      { cap: 'Front left: RIGHT, LEFT, RIGHT lunge', txt: 'Hop first. 1: RIGHT foot, a small step across to the left. 2: LEFT foot steps past it. 3: RIGHT foot, a long lunge. Your racket foot is always the last one to land at the net. Then home: 1 RIGHT foot pushes back, 2 LEFT foot steps back, 3 RIGHT foot comes level.',
        marks: [BASE(), corner('fl')], walk: { legs: [SPLIT(), { tag: 'Go', hit: 'Reach and hit', to: s(-1.28, 2.1, 'lungeFwd', 38), rest: 0.4, turned: 1.6, feet: [{ f: 'R', say: 'small step across', u: 0.34 }, { f: 'L', say: 'steps past it' }, { f: 'R', say: 'long lunge, heel first', heel: true, big: true }] }, HOME('pushes back', 'steps back', 'comes level', 0.7)] } },
      { cap: 'Right side: side, close, side', txt: 'Hop first. 1: RIGHT foot out to the side. 2: LEFT foot closes up to it. The feet never cross. 3: RIGHT foot out wide, and bend that knee. Hit. Then home: 1 RIGHT foot pushes back in, 2 LEFT foot steps out to the left, 3 RIGHT foot closes to your ready stance.',
        marks: [BASE(), corner('rs')], walk: { legs: [SPLIT(), { tag: 'Go', hit: 'Reach and hit', to: s(0.98, 3.35, SIDE, -12), rest: 0.4, feet: [{ f: 'R', say: 'out to the side', u: 0.44 }, { f: 'L', say: 'closes up, no crossing', shut: true }, { f: 'R', say: 'out wide, bend', heel: true, big: true }] }, HOME('pushes back in', 'steps out to the left', 'closes, ready', 0.48)] } },
      { cap: 'Left side: LEFT, then RIGHT across', txt: 'Hop first. 1: LEFT foot, a small step to the left. 2: RIGHT foot crosses in front, a long step, and you turn your back to the net a little. Hit a backhand. Then home: 1 RIGHT foot comes back, 2 LEFT foot steps next to it, 3 RIGHT foot sets your ready stance.',
        marks: [BASE(), corner('ls')], walk: { legs: [SPLIT(), { tag: 'Go', hit: 'Backhand: reach and hit', to: s(-0.95, 3.25, 'backhandReady', 62), rest: 0.4, turned: 2, feet: [{ f: 'L', say: 'small step to the left' }, { f: 'R', say: 'crosses in front', heel: true, big: true }] }, HOME('comes back', 'steps next to it', 'sets your ready stance', 0.88)] } },
      { cap: 'Back right: back, close, back, close, back, jump', txt: 'Hop first. 1 RIGHT foot back, and turn side-on. 2 LEFT foot closes up to it. 3 RIGHT foot back again. 4 LEFT foot closes again. 5 RIGHT foot back, and load it. Now jump off the RIGHT foot, hit at the top, and the legs swap: the LEFT foot lands first, behind you, then the RIGHT foot lands in front. Home: 1 RIGHT foot forward, 2 LEFT foot steps past it, 3 RIGHT foot comes level.',
        marks: [BASE(), corner('br')], walk: { legs: [SPLIT(), { tag: 'Go', hit: 'Elbow up, look at the shuttle', to: s(0.95, 4.72, LOAD, -50), rest: 0.12, turned: 1.4, feet: [{ f: 'R', say: 'back, turn side-on', u: 0.3, turn: 1 }, { f: 'L', say: 'closes up to it', u: 0.48, turn: 1, shut: true }, { f: 'R', say: 'back again', u: 0.72, turn: 1 }, { f: 'L', say: 'closes up again', shut: true }, { f: 'R', say: 'back, load it' }] }, SCISSOR(s(0.9, 4.45, 'overheadFollow', 10)), HOME('forward', 'steps past it', 'comes level', 0.45)] } },
      { cap: 'Back left: turn, close, back, jump', txt: 'Hop first. 1 RIGHT foot swings back behind you, so you turn side-on. 2 LEFT foot closes up to it. 3 RIGHT foot back again. Jump off the RIGHT foot and hit above your head, a little to the left. The LEFT foot lands first, behind you, then the RIGHT foot lands in front. Home: 1 RIGHT foot forward, 2 LEFT foot steps past it, 3 RIGHT foot comes level.',
        marks: [BASE(), corner('bl')], walk: { legs: [SPLIT(), { tag: 'Go', hit: 'Elbow up, look at the shuttle', to: s(-0.6, 4.5, LOAD, -72), rest: 0.12, turned: 1, feet: [{ f: 'R', say: 'swings behind you, turn', at: [-0.38, 4.2], turn: 1 }, { f: 'L', say: 'closes up to it', shut: true }, { f: 'R', say: 'back again, load it' }] }, SCISSOR(s(-0.7, 4.3, 'overheadFollow', 10)), HOME('forward', 'steps past it', 'comes level', 0.5)] } },
      { cap: 'Always go home', txt: 'Out to a corner, hit, home: RIGHT, LEFT, RIGHT. Say the feet aloud while you move. Do it slowly first. Go faster only when you never have to think about which foot is next.', dur: 0.8, hold: 3.0, cam: { at: [0, 0, 3.3], d: 8.4, az: 0, el: 50 },
        A: s(0, BASE_Z, 'ready'), marks: [BASE(), ...Object.keys(CORNERS).map((k) => corner(k, true))] },
    ],
  },

  // ------------------------------------------------------------------ OVERHEAD CLEAR
  {
    id: 'clear', title: 'The overhead clear', cam: { at: 'A', d: 3.6, az: 90, el: 8 },   // closer: the opener should show the player, not the whole court
    blurb: 'The most important shot: a high, deep shot from your back court that lands near the opponent\'s back line.',
    actors: pick('A', 'B'),
    init: { A: s(0.2, 4.4, 'ready'), B: f(-0.2, -4.4, 'overheadHit'), shuttle: [0.1, 2.6, -4.2] },
    again: { txt: 'Now the whole shot without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0.5, 1.2, 4.9], d: 4.5, az: 90, el: 5 }, trace: 'racket', pathFrom: 2, pathTo: 2, steps: [
      { A: s(0.6, 5.2, 'ready', -4), B: f(0, -4.4, 'trophy'), dur: 0.5, hold: 0.1 },
      { A: s(0.6, 5.3, 'trophy', -50), B: { pose: 'overheadHit' }, dur: 0.5, hold: 0.75, say: 'Turn, elbow high', shuttle: { from: 'B.racket', to: 'A.racket', el: 35, t: 0.2 } },
      { A: { ...s(0.6, 5.1, 'overheadFollow', 10), ...over(0.05) }, B: { pose: 'ready' }, hold: 0.3, say: 'Elbow up, reach, hit, legs swap', shuttle: { from: 'A.racket', to: [-0.3, 0.03, -6.0], el: 38, len: 1.7, t: 'hit' } },
      { A: s(0.6, 5.2, 'ready', 0), dur: 0.5, hold: 0.5, say: 'Ready again' },
    ] },
    steps: [
      { cap: 'Get behind the shuttle', txt: 'Go back with side steps until the shuttle is in front of your shoulder: 1 RIGHT foot back, 2 LEFT foot closes up, 3 RIGHT foot back again. Right-handed player shown.', dur: 3, hold: 1.2, foot: [{ f: 'R', n: 1, say: 'back', u: 0.5, turn: 1 }, { f: 'L', n: 2, say: 'closes up' }, { f: 'R', n: 3, say: 'back again' }], hand: FEET_L,
        B: { pose: 'overheadHit' }, A: s(0.6, 5.3, ['ready', { rth: LOAD[1].rth, rsh: LOAD[1].rsh, lth: LOAD[1].lth, lsh: LOAD[1].lsh }], -50),
        shuttle: { from: 'B.racket', to: 'A.racket', el: 35 }, cam: { at: [0.3, 0.7, 4.6], d: 5.8, az: 0, el: 28 } },
      { cap: 'Turn sideways, trophy pose', txt: 'Turn side-on. Racket arm up and back, elbow high. Point your other hand at the shuttle.', dur: 1.0, hold: 2.6,
        A: s(0.6, 5.3, 'trophy', -50), cam: { at: 'A', d: 4.4, az: 90, el: 8 }, hand: FH_HAND },
      { cap: 'Hit up and in front', txt: 'Push off your back foot and turn your chest. The elbow goes up first and the racket drops behind your back, then reach up and hit at the highest point, a little in front of you. The legs swap in the air: the LEFT foot lands first, behind you, then the RIGHT foot lands in front.', hold: 2.0, foot: LEGS_SWAP, hand: FEET_R,
        A: { ...s(0.6, 5.1, 'overheadFollow', 10), ...over(0.05) }, B: f(0, -4.4, 'ready'),
        shuttle: { from: 'A.racket', to: [-0.3, 0.03, -6.0], el: 38, len: 2.1, t: 'hit' }, cam: { at: 'A', d: 4.4, az: 90, el: 8 } },
      { cap: 'Follow through, then recover', txt: 'The racket has swung down across your body and your RIGHT foot is in front. Now go home: 1 RIGHT foot forward, 2 LEFT foot steps past it, 3 RIGHT foot comes level. Ready again.', dur: 3, hold: 1.6, foot: HOME3, hand: FEET_L,
        A: s(0.3, 4.0, 'ready', 0), cam: { at: [0.5, 0.6, 4.4], d: 5.6, az: 0, el: 28 } },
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
    init: { A: s(0.5, 5.3, 'trophy', -50), B: f(0, -4.4, 'ready'), shuttle: [0.9, 2.6, 5.0] },
    again: { txt: 'Now the whole shot without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0.5, 1.0, 3.6], d: 7, az: 80, el: 8 }, trace: 'racket', pathFrom: 2, pathTo: 2, steps: [
      { A: s(0.5, 5.2, 'ready', -4), B: f(0, -4.4, 'trophy'), dur: 0.5, hold: 0.1 },
      { A: s(0.5, 5.3, 'trophy', -50), B: { pose: 'overheadHit' }, dur: 0.5, hold: 0.75, say: 'Same start as a clear', shuttle: { from: 'B.racket', to: 'A.racket', el: 35, t: 0.2 } },
      { A: { ...s(0.5, 5.1, 'overheadFollow', 10), ...over(0.05) }, B: { pose: 'ready' }, dur: 1.45, hold: 0.5, say: 'Same swing, soft touch', shuttle: { from: 'A.racket', to: [-0.5, 0.03, -1.7], over: 1.9, len: 1.4, t: 'hit' } },
      { A: s(0.5, 5.2, 'ready', 0), dur: 0.5, hold: 0.4 },
    ] },
    steps: [
      { cap: 'Prepare like a clear', txt: 'The opponent should not know whether you will clear or drop. Use the same trophy pose.', dur: 0.6, hold: 2.4 },
      { cap: 'Slow the racket down', cam: { at: [0.5, 0.95, 4.9], d: 5.4, az: 100, el: 10 }, txt: 'Hit with a slower swing and a soft wrist. Think about "placing" the shuttle, not smashing it. The legs swap as in a clear: LEFT foot down first, behind you, then the RIGHT foot in front.', dur: 1.6, hold: 1.8, foot: LEGS_SWAP, hand: FEET_R,
        A: { ...s(0.5, 5.1, 'overheadFollow', 10), ...over(0.05) },
        shuttle: { from: 'A.racket', to: [-0.5, 0.03, -1.7], over: 1.9, len: 1.7, t: 'hit' } },
      { cap: 'Land it close to the net', txt: 'The best drops fall just over the net, in the front court, so the opponent must run forward. Then go home: 1 RIGHT foot forward, 2 LEFT foot past it, 3 RIGHT foot level.', dur: 3, foot: HOME3, hand: FEET_L, hold: 3.0,
        A: s(0.5, 4.4, 'ready', 0), cam: { at: [0.3, 0.2, 3.1], d: 8.4, az: 0, el: 34 },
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
    init: { A: s(0.4, 4.7, 'trophy', -50), B: f(0, -4.5, 'ready'), shuttle: [0.7, 3.0, 4.2] },
    again: { txt: 'Now the whole shot without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0.5, 1.2, 4.2], d: 4.8, az: 90, el: 5 }, trace: 'racket', pathFrom: 2, pathTo: 2, steps: [
      { A: s(0.5, 4.6, 'ready', -4), B: f(0, -4.5, 'trophy'), dur: 0.5, hold: 0.1 },
      { A: s(0.5, 4.7, 'trophy', -50), B: { pose: 'overheadHit' }, dur: 0.5, hold: 0.6, say: 'Side-on, racket back', shuttle: { from: 'B.racket', to: 'A.racket', el: 42, t: 0.2 } },
      { A: { ...s(0.5, 4.5, 'smashLand', 15), jump: { h: 0.2, load: ['trophy', { lean: 4 }], air: 'smashJump', hit: 'smashHit', hitAt: 0.52, pose: 'smashLand' } }, B: { pose: 'ready' }, hold: 0.35, say: 'Bend, jump, hit at the top, land soft', shuttle: { from: 'A.racket', to: [0.2, 0.03, -3.8], over: 1.85, len: 0.55, t: 'hit' } },
      { A: s(0.5, 4.6, 'ready', 0), dur: 0.5, hold: 0.5 },
    ] },
    steps: [
      { cap: 'A high shuttle is your chance', txt: 'When the opponent hits the shuttle high, you can attack. Get under it, side-on, with the racket back.', dur: 0.7, hold: 2.2 },
      { cap: 'Bend and load', txt: 'Bend both knees, with your knees over your toes. Racket up, other hand pointing at the shuttle. The jump comes from the legs, not from the arm.', dur: 0.7, hold: 2.2, bend: false,
        A: s(0.4, 4.7, ['trophy', { lean: 6, rth: [0.42, -0.62, -0.5], rsh: [0.05, -0.85, 0.5], lth: [-0.46, -0.62, -0.5], lsh: [-0.08, -0.85, 0.5] }], -50) },
      { cap: 'Jump, and hit it at the top', txt: 'Push off your toes. In the air the chest opens and the racket drops behind your back, then the elbow leads and the arm snaps down. Hit at the highest point, in front of you.', hold: 1.6,
        A: { ...s(0.5, 4.5, 'smashLand', 15), jump: { h: 0.2, load: ['trophy', { lean: 4 }], air: 'smashJump', hit: 'smashHit', hitAt: 0.52, pose: 'smashLand' } }, shuttle: { from: 'A.racket', to: [0.2, 0.03, -3.8], over: 1.85, len: 0.75, t: 'hit' } },
      { cap: 'Land like a cat', txt: 'Land on BOTH feet, toes first, then heels. Both knees bend to soak up the landing and stay in line with your toes. No sound! Then come back to base.', foot: { f: 'B', say: 'toes first, knees bend' }, hand: FEET_L, dur: 0.8, hold: 2.2,
        A: s(0.5, 4.5, 'smashLand', 15), bend: false, cam: { at: [0.5, 0.6, 4.5], d: 4.6, az: 130, el: 10 } },
      { cap: '✗ Not like this: stiff legs', txt: 'Landing flat-footed with straight knees jars the knees and the back. If you hear a thump, jump lower and bend more.', hold: 1.8, cam: { at: 'A', d: 3.6, az: 130, el: 6 },
        A: { ...s(0.5, 4.5, 'stand', 15), jump: { h: 0.16, air: 'armsUp', hitAt: 0.5, stiff: true } }, bad: true },
      { cap: 'Smash safely', txt: 'Under-10s: practise the full swing without power first. Warm up the shoulder, and stop if it hurts.', dur: 0.7, hold: 3.0, A: s(0, BASE_Z, 'ready'),
        marks: [{ t: 'label', text: 'Technique first, power later', x: 0, y: 2.2, z: 3.4, s: 0.5 }] },
    ],
  },

  // ------------------------------------------------------------------ NET PLAY
  {
    id: 'net', title: 'Net play', cam: { at: [0.5, 0.9, 1.6], d: 8.2, az: 60, el: 14 },
    blurb: 'Soft shots at the net: push, lift and kill.',
    actors: pick('A', 'B'),
    init: { A: s(0.5, 3.4, 'netReady', 0), B: f(0.3, -4.4, 'overheadHit'), shuttle: [0.5, 2.0, -4.3] },
    again: { txt: 'The lift without stopping: big step, racket low, lift with the legs. Once slowly, then at real speed.', cam: { at: [0.9, 0.8, 2.2], d: 4.2, az: 75, el: 8 }, trace: 'racket', pathFrom: 2, pathTo: 2, steps: [
      { A: s(0.9, 2.7, 'netReady', 0), B: f(0.3, -4.4, 'trophy'), dur: 0.7, hold: 0.1 },
      { A: s(1.0, 2.3, 'lungeLow', 4), B: { pose: 'overheadHit' }, dur: 0.6, hold: 0.25, say: 'Big step, racket low', shuttle: { from: 'B.racket', to: 'A.racket', over: 1.95, t: 0.1 } },
      { A: s(1.0, 2.3, 'liftHit', 4), dur: 0.3, hold: 0.35, say: 'Lift it high', shuttle: { from: 'A.racket', to: [-0.2, 0.03, -5.9], over: 2.2, len: 1.7 } },
      { A: s(0.9, 2.7, 'netReady', 0), B: { pose: 'ready' }, dur: 0.7, hold: 0.5, say: 'Push back and get ready' },
    ] },
    steps: [
      { cap: 'Ready at the net', txt: 'Stand near the middle of the front court with the racket up in front. Watch the shuttle.', dur: 0.6, hold: 1.6 },
      { cap: 'The opponent drops it', txt: 'A drop shot comes over the net. 1 RIGHT foot, a small step. 2 LEFT foot steps past it. 3 RIGHT foot, a big lunge: the heel lands first, toes to the shuttle.', dur: 3, hold: 1.8, cam: { at: [0.7, 0.5, 2.5], d: 6, az: 0, el: 28 }, bend: false, foot: [{ f: 'R', n: 1, say: 'small step', u: 0.24 }, { f: 'L', n: 2, say: 'steps past it' }, { f: 'R', n: 3, say: 'big lunge, heel first', heel: true }], hand: FEET_L,
        B: { pose: 'overheadHit' }, A: s(0.9, 2.0, 'lungeFwd', 4),
        shuttle: { from: 'B.racket', to: 'A.racket', over: 1.95 } },
      { cap: 'Lift when it is low', txt: 'If the shuttle is below the net tape, lift it up and deep with an underarm swing.', dur: 0.8, hold: 2.2,
        A: s(1.0, 2.0, 'lungeLow', 4), cam: { at: [0.5, 0.9, 1.6], d: 8.2, az: 60, el: 14 },
        marks: [{ t: 'ring', x: 1.0, y: 1.55, z: 1.1, r: 0.35, c: C.out, label: 'Tape height', ls: 0.34 }] },
      { cap: 'Up it goes', txt: 'Lift the shuttle high over the opponent so it falls near their back line. Then return to base.', dur: 0.6, hold: 2.2,
        A: s(1.0, 2.0, 'liftHit', 4), shuttle: { from: 'A.racket', to: [-0.2, 0.03, -5.9], over: 2.2, len: 2.4 } },
      { cap: 'Kill when it is high', txt: 'If the shuttle floats above the tape, hit it downwards at once. This is a net kill.', dur: 0.8, hold: 2.2,
        A: s(1.0, 1.5, 'netKill', 4), B: f(0, -4.4, 'ready'),
        shuttle: { from: 'A.racket', to: [-0.2, 0.03, -2.4], over: 1.8, len: 0.7 } },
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
    again: { txt: 'The block without stopping: low, racket in front, and just meet the shuttle. Once slowly, then at real speed.', cam: { at: [0.3, 0.8, 3.0], d: 4.8, az: 60, el: 8 }, steps: [
      { A: s(0.4, 3.3, 'ready', 0), B: f(0.4, -4.4, 'smashJump'), dur: 0.5, hold: 0.1, say: 'Low and wide' },
      { A: s(0.4, 3.3, 'block', 0), B: { pose: 'smashHit' }, dur: 0.3, hold: 0.35, say: 'Racket in front', shuttle: { from: 'B.racket', to: 'A.racket', over: 1.85, t: 0.2 } },
      { A: s(0.45, 3.2, 'block', 0), B: { pose: 'ready' }, dur: 0.14, hold: 0.7, say: 'Meet it. No swing', shuttle: { from: 'A.racket', to: [0.2, 0.03, -2.2], over: 1.8, len: 1.1 } },
      { A: s(0.4, 3.3, 'ready', 0), dur: 0.5, hold: 0.4, say: 'Ready again' },
    ] },
    steps: [
      { cap: 'Low and wide', txt: 'Get low with your feet wide. Racket out in front, not by your body.', dur: 0.8, hold: 1.8, B: { pose: 'trophy' }, A: { pose: 'block' } },
      { cap: 'The smash arrives', txt: 'Keep your eyes on the shuttle. Do not swing big. A small movement is enough.', dur: 0.6, hold: 0.5,
        B: { pose: 'smashHit' }, shuttle: { from: 'B.racket', to: 'A.racket', over: 1.85 } },
      { cap: 'Block it soft', txt: 'Meet the shuttle in front and "catch" it with the racket. It drops just over the net.', dur: 0.4, hold: 1.8,
        A: s(0.5, 3.2, 'block', 0), shuttle: { from: 'A.racket', to: [0.2, 0.03, -2.2], over: 1.8, len: 1.4 } },
      { cap: 'Or lift it high', txt: 'If you cannot block, hit an underarm lift: high and deep, so you have time to recover.', dur: 0.9, hold: 2.4,
        B: { pose: 'ready' }, A: s(0.9, 3.0, 'liftHit', 0), shuttle: { from: 'A.racket', to: [0, 0.03, -5.8], over: 2.4, len: 2.4 } },
      { cap: 'Stay in the game', txt: 'Defence is not giving up. A good block or lift can turn into your attack.', dur: 0.8, hold: 2.6, A: s(0, BASE_Z, 'ready') },
    ],
  },

  // ------------------------------------------------------------------ BACKHAND
  {
    id: 'backhand', title: 'Backhand', cam: { at: 'A', d: 3.6, az: 205, el: 10 },
    blurb: 'For shuttles on your left side: turn your back to the net and use your thumb.',
    actors: pick('A', 'B'),
    init: { A: s(-1.0, 3.3, 'ready'), B: f(0.2, -4.4, 'ready'), shuttle: [-1.9, 1.4, -4.2] },
    again: { txt: 'Now the whole shot without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [-1.7, 1.05, 3.9], d: 4.2, az: 250, el: 6 }, trace: 'racket', pathFrom: 2, pathTo: 2, steps: [
      { A: s(-1.5, 3.4, 'ready', 0), B: f(0.2, -4.4, 'trophy'), dur: 0.5, hold: 0.1 },
      { A: { ...s(-1.9, 4.0, 'backhandReady', 112), n: 2, lead: 'L' }, B: { pose: 'overheadHit' }, dur: 0.6, hold: 0.65, say: 'Turn your back, elbow up', hand: BH_HAND, shuttle: { from: 'B.racket', to: 'A.racket', el: 30, t: 0.2 } },
      { A: { ...s(-1.9, 4.0, 'backhandHit', 112), via: [{ at: 0.5, pose: 'backhandLead' }] }, dur: 0.34, hold: 0.25, say: 'Elbow, then snap', hand: BH_HAND, shuttle: { from: 'A.racket', to: [0.2, 0.03, -5.7], el: 40, len: 1.5 } },
      { A: s(-1.5, 3.4, 'ready', 0), B: { pose: 'ready' }, dur: 0.6, hold: 0.5, say: 'Ready again' },
    ] },
    steps: [
      { cap: 'Shuttle on your left', txt: 'If it comes to your left side, do not stretch your forehand. Change to the backhand.', dur: 0.8, hold: 2.0,
        B: { pose: 'overheadHit' }, A: s(-1.1, 3.3, 'ready', 0), shuttle: { from: 'B.racket', to: 'A.racket', el: 28 } },
      { cap: 'Turn your back to the net', txt: '1 LEFT foot, a small step to the back left. 2 RIGHT foot, your racket foot, crosses over, and your back turns to the net. Lift your elbow and point it at the shuttle. Racket head low, thumb flat on the wide side of the handle.', dur: 2.2, hold: 2.2, foot: [{ f: 'L', n: 1, say: 'small step, back left' }, { f: 'R', n: 2, say: 'crosses over', heel: true }],
        A: s(-1.9, 4.0, 'backhandReady', 112), bend: false, cam: { at: [-1.6, 0.62, 3.8], d: 5, az: 250, el: 12 } },
      { cap: 'Elbow first, then snap', txt: 'The elbow goes up first. Then the forearm turns and the racket snaps past it, with a push from the thumb. Hit high, and stop the racket: no big swing after it.', dur: 0.9, hold: 2.0,
        A: { ...s(-1.9, 4.0, 'backhandHit', 112), via: [{ at: 0.6, pose: 'backhandLead' }] }, cam: { at: 'A', d: 3.8, az: 250, el: 6 }, hand: BH_HAND, B: { pose: 'ready' },
        shuttle: { from: 'A.racket', to: [0.2, 0.03, -5.7], el: 40, len: 2.0 } },
      { cap: 'Back to base', txt: 'Come back to the middle. Backhands feel strange at first: practise slowly.', dur: 1.0, hold: 2.2, A: s(0, BASE_Z, 'ready') },
    ],
  },

  // ------------------------------------------------------------------ SERVE
  {
    id: 'serve', title: 'The serve', cam: { at: 'A', d: 4.8, az: 118, el: 10 },
    blurb: 'Every rally starts with a serve. Learn the low serve, with the shuttle hit below your waist.',
    actors: pick('A', 'B'),
    init: { A: s(1.1, 2.5, 'ready'), B: f(-1.1, -2.6, 'ready'), shuttle: [0.8, 1.05, 2.0] },
    again: { txt: 'Now the whole shot without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: 'A', d: 3.8, az: 110, el: 6 }, trace: 'racket', steps: [
      { A: { ...s(1.1, 2.4, 'serveSet', -6), via: [{ at: 0.5, pose: ['serveSet', { ru: [0.7, -0.7, -0.1], rf: [0.6, -0.4, -0.7], rr: [0.85, 0.1, -0.5] }] }] }, B: f(-1.1, -2.6, 'ready'), dur: 0.6, hold: 0.5, say: 'Racket back, shuttle out in front', shuttle: { hide: true, t: 0 } },
      { A: s(1.1, 2.4, 'serveHit', -4), dur: 0.38, hold: 0.06, say: 'Push it, below the waist', shuttle: { from: 'A.racket', to: [-1.2, 0.03, -2.4], over: 1.7, len: 1.2 } },
      { A: s(1.1, 2.4, 'serveFollow', -4), dur: 0.35, hold: 0.9, say: 'Finish up and forward' },
    ] },
    steps: [
      { cap: 'Start in the right box', txt: 'Stand just behind the short service line. With a score of 0 or any even number, serve from the right box.', dur: 0.9, hold: 3.0,
        cam: { at: [0, 0, 1], d: 16, az: 0, el: 56 },
        marks: [{ t: 'zone', x0: 0, z0: 1.98, x1: 3.05, z1: 5.94, c: C.good, o: 0.35, label: 'Your box', ls: 0.4 }, { t: 'zone', x0: -3.05, z0: -5.94, x1: 0, z1: -1.98, c: C.out, o: 0.35, label: 'Their box', ls: 0.4 }] },
      { cap: 'Set up', txt: 'LEFT foot in front, RIGHT foot behind. Hold the shuttle by its feathers in your left hand, out in front. Racket back, low.', dur: 1.0, hold: 3.0,
        A: s(1.1, 2.4, 'serveSet', -6), cam: { at: 'A', d: 4.0, az: 120, el: 10 }, hand: FH_HAND },
      { cap: 'Hit below your waist', txt: 'The shuttle must be hit below your waist (the red ring). Swing the racket forward and up, smoothly.', dur: 0.6, hold: 1.6,
        A: s(1.1, 2.4, 'serveHit', -4),
        shuttle: { from: 'A.racket', to: [-1.2, 0.03, -2.4], over: 1.7, len: 1.4 },
        marks: [{ t: 'ring', x: 1.1, y: 0.95, z: 2.3, r: 0.55, c: C.out, label: 'Waist line', ls: 0.34 }] },
      { cap: 'Over the net, diagonally', txt: 'Aim across to the box diagonally opposite. A low serve just clears the net and drops near the short line.', dur: 0.6, hold: 3.0,
        A: s(1.1, 2.4, 'serveFollow', -4), cam: { at: [0, 0, 0], d: 21, az: 0, el: 52 },
        marks: [{ t: 'arrow', pts: [[0.9, 2.3], [-1.1, -2.4]], c: C.out, y: 0.5, w: 0.1 }, { t: 'zone', x0: -3.05, z0: -5.94, x1: 0, z1: -1.98, c: C.good, o: 0.35 }] },
      { cap: 'High serve (singles)', txt: 'In singles you can also serve high and deep, to push the opponent to the back line.', dur: 0.9, hold: 3.0,
        A: s(1.1, 2.4, 'serveHit', -4), shuttle: { from: 'A.racket', to: [-0.9, 0.03, -6.0], el: 60, len: 2.2 }, cam: { at: [0, 0, 0], d: 21, az: 0, el: 52 } },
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
      { cap: 'The back player smashes', txt: 'The partner at the back hits a steep smash or a sharp drop.', dur: 0.8, hold: 0.6,
        A: { pose: 'smashHit' }, shuttle: { from: 'A.racket', to: 'B.racket', over: 1.85 } },
      { cap: 'The net player pounces', txt: 'The partner at the net looks for a weak reply and kills it. Stay ready, racket up. Never turn your back.', dur: 0.9, hold: 1.6,
        B: { pose: 'block' }, B2: { pose: 'ready' }, shuttle: { from: 'B.racket', to: 'A2.racket', over: 1.9 } },
      { cap: 'Kill it', txt: 'The net player steps in and hits it down before the opponents can reset. Point won.', dur: 0.8, hold: 2.4,
        A2: s(-0.8, 1.7, 'netKill', 5), shuttle: { from: 'A2.racket', to: [0.4, 0.03, -2.6], over: 1.8, len: 0.7 } },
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
      { cap: 'Low, wide, racket out', txt: 'Bend your knees, racket out in front. A short block is better than a big swing.', dur: 0.8, hold: 0.8,
        A: { pose: 'block' }, A2: { pose: 'block' }, B: { pose: 'smashHit' }, shuttle: { from: 'B.racket', to: 'A.racket', over: 1.85 } },
      { cap: 'Block it soft', txt: 'Block the smash so the shuttle drops just over the net, or lift it high to the back.', dur: 0.5, hold: 2.2,
        A: s(1.5, 3.3, 'block', 0), B2: { pose: 'netKill' }, shuttle: { from: 'A.racket', to: [0.8, 0.03, -2.2], over: 1.8, len: 1.4 } },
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
        A: s(1.1, 2.4, 'serveHigh'), cam: { at: 'A', d: 4.2, az: 110, el: 10 },
        shuttle: { from: 'A.racket', to: [-1.2, 0.03, -2.4], el: 25, len: 1.4 },
        marks: [{ t: 'ring', x: 1.1, y: 0.95, z: 2.3, r: 0.55, c: C.out, label: 'Waist line', ls: 0.34 }, { t: 'label', text: 'Too high = fault', x: 0.85, y: 2.5, z: 1.95, s: 0.42, bg: 'rgba(200,50,30,.92)' }] },
      { cap: 'Do not hit it twice', txt: 'Hit the shuttle once, then let your partner or the opponent hit. Do not carry or sling the shuttle on your racket.', dur: 0.8, hold: 2.8,
        A: s(0.8, 3.4, 'ready'), cam: { at: [0, 0.9, 2.2], d: 8.5, az: 30, el: 16 },
        marks: [{ t: 'label', text: 'One hit only. No carrying, no double hits', x: 0, y: 2.2, z: 2.6, s: 0.44 }] },
    ],
  },

  // ------------------------------------------------------------------ WARM-UP
  {
    id: 'warmup', feetColours: true, title: 'Warm-up moves', cam: { at: [0, 0.82, 5.2], d: 3.5, az: 180, el: 4 },   // straight from the front, the whole body in the picture
    blurb: 'Each move at real speed, then slowly, then ten or so times together. A ten-minute warm-up keeps young muscles safe.',
    actors: pick('A'),
    init: { A: s(0, 5.2, 'relaxed') },
    // `move` names a repeating move in moves.js. Tap "Keep repeating" on the picture to stay on one move.
    steps: [
      { cap: 'Easy jog', txt: 'Jog on the spot, or two laps of the court. Light feet, loose shoulders, arms swinging by your sides.', move: 'jog' },
      { cap: 'High knees', txt: '20 seconds. Each knee comes up to hip height while the other arm swings forward. Stay tall and land on your toes.', move: 'highKnees' },
      { cap: 'Heel flicks', txt: '20 seconds. Kick each heel up to your bottom. Knees point at the floor.', move: 'heelFlicks' },
      { cap: 'Jumping jacks', txt: '20 times. Jump your feet wide as your arms go up, then jump back in. Bend your knees a little every time you land.', move: 'jacks' },
      { cap: 'Side shuffles', txt: 'Three steps to the right, three steps back. Going right: RIGHT foot steps out, LEFT foot closes up. Going left: LEFT foot steps out, RIGHT foot closes up. Stay low and do not cross your feet. Blue shoe = right foot, orange shoe = left foot.', move: 'sideShuffle' },
      { cap: 'Fast feet', txt: 'Tiny running steps, as quick as you can, for 10 seconds. Rest, then do it again. Quiet feet are quick feet.', move: 'fastFeet' },
      { cap: 'Arm circles', txt: 'Big slow circles: 10 forwards, then 10 backwards. Arms long, neck relaxed.', move: 'armCircles' },
      { cap: 'Arm swings across', txt: '10 times. Open your arms wide, then hug yourself. Change which arm is on top each time.', move: 'crossSwings' },
      { cap: 'Wrist circles', txt: '10 each way with the racket. The elbow stays by your side: only the wrist draws the circle.', move: 'wristCircles' },
      { cap: 'Chest twists', txt: '10 times. Turn your chest left and right, slowly. Your hips and feet keep pointing forward.', move: 'twists' },
      { cap: 'Lunges', txt: '5 each leg. A big step forward, then sink until the front knee is bent to 90 degrees, right above the ankle. Push back up.', move: 'lunges' },
      { cap: 'After play: front of the thigh', txt: 'Hold your foot behind you for 20 seconds, then change legs. Touch a wall if you wobble.', move: 'quad' },
      { cap: 'After play: back of the thigh', txt: 'One heel in front with a straight leg, toes up. Bow forward with a long back. 20 seconds each leg.', move: 'hamstring' },
      { cap: 'After play: calf', txt: 'One foot far behind, heel flat on the floor, front knee bent. 20 seconds each leg.', move: 'calf' },
      { cap: 'After play: shoulder', txt: 'One arm straight across your chest, hug it in with the other. 20 seconds each side. No bouncing.', move: 'shoulder' },
      { cap: 'After play: back of the arm', txt: 'One elbow points at the sky, hand down your back. Help with the other hand. 20 seconds each side.', move: 'triceps' },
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
        shuttle: { from: 'P.hand', to: 'A.racket', el: 55 }, P: { pose: 'point' } },
      { cap: 'The child hits and returns', txt: 'The child hits, steps back to base, and gets ready. Feed the next one only when they are ready.', dur: 0.9, hold: 2.4,
        A: s(0.9, 4.5, 'overheadHit', 0), P: { pose: 'feed' },
        shuttle: { from: 'A.racket', to: [0, 0.03, -5.8], el: 38, len: 2.4 } },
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
