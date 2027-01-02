// 3D lessons. Each lesson is a short animation made of steps. Ground coordinates (metres):
// z runs along the pitch. The striker's stumps are at z = +10.06, the bowler's at z = -10.06 (22 yards = 20.12 m apart).
// x runs across: the OFF side of a right-handed batter is +x, the LEG side is -x.
// A = you (right-handed, orange), A2 = partner, B = bowler (blue), K = wicketkeeper, U = umpire, P = parent, F1-F3 = fielders.
// Ball flights: from / via / to are [x, y, z] or 'A.bat' | 'A.hand' | 'A.head' (that player's bat sweet spot, hand or head at that moment).

const kid = (label, shirt, extra = {}) => ({ label, shirt, shorts: '#243b53', hair: '#2b1d14', ...extra });
const ACT = {
  A: kid('You', '#f08a24', { band: '#ffffff' }),
  AH: kid('You', '#f08a24', { helmet: '#1c4fa8' }),
  AG: kid('You', '#f08a24', { helmet: '#1c4fa8', pads: true, gloves: '#f4f4ee' }),
  A2: kid('Partner', '#1fa6a0', { hair: '#3a2416', ponytail: true, skin: '#c98d5f', labelBg: 'rgba(31,166,160,.9)' }),
  A2H: kid('Partner', '#1fa6a0', { hair: '#3a2416', skin: '#c98d5f', helmet: '#1c4fa8', labelBg: 'rgba(31,166,160,.9)' }),
  B: kid('Bowler', '#3b6fd6', { skin: '#efc29b', hair: '#1c1c1c', labelBg: 'rgba(59,111,214,.9)' }),
  K: kid('Keeper', '#c0392b', { skin: '#b9774e', hair: '#111', gloves: '#f1e8c8', labelBg: 'rgba(192,57,43,.9)' }),
  U: { label: 'Umpire', shirt: '#f4f1e8', shorts: '#2b2b2b', hair: '#3a2a1c', scale: 1.2, skin: '#d99d6d', hat: '#f4f1e8', labelBg: 'rgba(60,60,60,.9)' },
  P: { label: 'Parent', shirt: '#2f6f4f', shorts: '#3b3b3b', hair: '#3a2a1c', scale: 1.2, skin: '#d99d6d', labelBg: 'rgba(47,111,79,.9)' },
  F1: kid('Fielder', '#8e5bd6', { skin: '#b9774e', hair: '#111', ponytail: true, labelBg: 'rgba(142,91,214,.9)' }),
  F2: kid('Fielder', '#d6b83b', { skin: '#efc29b', hair: '#5a3b1c', labelBg: 'rgba(160,130,20,.9)' }),
  F3: kid('Fielder', '#e0507a', { skin: '#c98d5f', hair: '#222', labelBg: 'rgba(224,80,122,.9)' }),
};
const pick = (...ids) => Object.fromEntries(ids.map((i) => [i, ACT[i]]));

const C = { out: '#ff5a36', good: '#1fa64a', blue: '#2b6cb0', gold: '#ffd23f', purple: '#8e5bd6', white: '#ffffff' };
const TR = '#ffd23f';
const ST = 10.06;
// positions: the striker's end
const bt = (pose, x = -0.35, z = 9.4, face = -90) => ({ x, z, pose, face });   // a right-handed batter, side-on
const bw = (pose, z = -9.6, x = 0, face = 180) => ({ x, z, pose, face });      // the bowler, facing the batter
const at = (x, z, pose, face = 0) => ({ x, z, pose, face });
const REL = [0.05, 2.05, -9.0];                                                  // where the ball leaves the bowler's hand
const GROUND = [0.2, 0.04, 0];
// a delivery: leaves the hand, bounces once, arrives near the bat
const dlv = (bounceZ, end, o = {}) => ({ from: REL, via: [[o.bx ?? 0, 0.04, bounceZ]], to: end, apex: o.apex ?? [0.5, 0.12], len: o.len ?? 1.6, trail: TR });
// where a player stands on the ground plan: angle from straight (+ = off side), distance from the batter's stumps
const fp = (deg, d) => [Math.round(d * Math.sin(deg * Math.PI / 180) * 10) / 10, Math.round((ST - d * Math.cos(deg * Math.PI / 180)) * 10) / 10];
const cb = (d = 4.2, az = 150, el = 10) => ({ at: 'A', d, az, el });          // camera on you, from the bowler's side
const PLAN = { at: [0, 0, 3], d: 38, az: 0, el: 78 };
const lab = (text, x, y, z, s = 0.42) => ({ t: 'label', text, x, y, z, s });

// A numbered footprint for a standing foot placement (right foot = blue, left = orange): root x, z, body facing `face` (deg), ankle offset [lx, lz] in the body frame.
const fpm = (n, right, x, z, face, lx, lz) => {
  const r = face * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r);
  return { t: 'foot', n, r: right, face, x: Math.round((x + lx * c + lz * sn - 0.05 * sn) * 100) / 100, z: Math.round((z - lx * sn + lz * c - 0.05 * c) * 100) / 100 };
};
const bf = (n, right, lx, lz, x = -0.35, z = 9.4) => fpm(n, right, x, z, -90, lx, lz);   // the side-on batter: right = back foot, left = front foot
const fcam = (az = 80, el = 42, d = 3.3) => ({ at: 'A', d, az, el });                    // a close, high camera that shows the feet

const LANE = [{ t: 'zone', x0: 12.6, z0: 0, x1: 15.4, z1: 12, c: '#8d8d8d', o: 0.9 }, { t: 'box', x: 14, z: 12.2, w: 4.4, h: 1.6, d: 0.3, c: '#d8cdb8' }, { t: 'stumps', x: 14, z: 11.95, face: 180 }];

const H_BAT = { title: 'Two hands, close together', on: 'bat', hands: 2, az: 300, el: 6, d: 0.48, at: [0, -0.04, 0] };

export const LESSONS = [
  // ------------------------------------------------------------------ THE GROUND
  {
    id: 'ground', title: 'Meet the ground', cam: { at: [0, 0, 0], d: 70, az: 0, el: 55 },
    blurb: 'The oval, the 22-yard pitch, stumps, creases, and the off side and leg side.',
    actors: pick('A', 'B', 'K'),
    init: { A: bt('batStance'), B: bw('runBallA'), K: at(0, 12.2, 'keeperStance', 0) },
    steps: [
      { cap: 'Cricket is played on an oval', txt: 'The edge of the field is the boundary. A rope (or a line of cones) marks it. Cricket for kids can be played on any flat, safe open space.', dur: 0.8, hold: 2.8,
        marks: [lab('Boundary', 0, 2, -34, 0.9), lab('The pitch', 6, 1.5, 0, 0.8)] },
      { cap: 'The pitch is 22 yards long', txt: '22 yards is 20.12 metres. Younger children use a shorter pitch. Check what your local cricket board advises.', dur: 0.9, hold: 2.8, cam: { at: [0, 0, 0], d: 34, az: 50, el: 38 },
        marks: [{ t: 'arrow', pts: [[2.4, 9.8], [2.4, -9.8]], c: C.gold, w: 0.14, y: 0.05, label: '22 yards = 20.12 m', ly: 0.9, ls: 0.6 }] },
      { cap: 'Stumps and bails', txt: 'Three stumps with two bails on top make a wicket. There is one wicket at each end of the pitch. It stands 71 cm (28 inches) tall.', dur: 0.9, hold: 2.8, cam: { at: [0, 0.45, 10.06], d: 4.2, az: 160, el: 10 },
        marks: [lab('A wicket: 3 stumps + 2 bails', 0, 1.2, 10.06, 0.34)] },
      { cap: 'The creases', txt: 'The popping crease is the line the batter must be behind to be safe. The bowler\'s back foot lands between the return creases.', dur: 0.9, hold: 3.0, cam: { at: [0, 0, 8], d: 11, az: 0, el: 80 },
        marks: [{ t: 'zone', x0: -1.83, z0: 8.84, x1: 1.83, z1: 10.06, c: C.good, o: 0.3 }, lab('Popping crease', 2.8, 0.6, 8.84, 0.3), lab('Batter\'s safe area', -2.6, 0.6, 9.5, 0.3), lab('Stumps', 2.2, 0.6, 10.06, 0.3)] },
      { cap: 'Off side and leg side', txt: 'For a right-handed batter, the off side is the side the chest faces. The leg side is behind the batter. A left-hander is the other way round.', dur: 0.9, hold: 3.2, cam: { at: [0, 0, 5], d: 30, az: 0, el: 82 },
        marks: [{ t: 'zone', x0: 0.1, z0: -22, x1: 22, z1: 22, c: C.blue, o: 0.18, label: 'OFF side', ls: 0.9 }, { t: 'zone', x0: -22, z0: -22, x1: -0.1, z1: 22, c: C.gold, o: 0.22, label: 'LEG side', ls: 0.9 }] },
      { cap: 'Who is who', txt: 'The batter faces the ball. The bowler delivers it. The wicketkeeper stands behind the stumps. Everyone else fields.', dur: 0.9, hold: 3.0, cam: { at: [0, 0.8, 10], d: 22, az: 90, el: 12 },
        marks: [lab('Bowler', 0, 2.8, -9.6, 0.4), lab('Batter', -0.35, 2.4, 9.4, 0.4), lab('Wicketkeeper', 0, 2.1, 12.2, 0.4)] },
    ],
  },

  // ------------------------------------------------------------------ SAFETY GEAR
  {
    id: 'gear', title: 'Safety gear', cam: cb(4.4, 160, 9),
    blurb: 'Helmet, pads, gloves and guards: what to wear, and why soft balls come first.',
    actors: pick('AG'), init: { AG: at(0, 6, 'batCarry', 0) },
    steps: [
      { cap: 'Soft balls first', txt: 'Children under about 10 should start with a soft ball (a tennis, rubber or Kwik cricket ball). It teaches the skills without the fear.', dur: 0.8, hold: 3.0, AG: { pose: 'batCarry', x: 0, z: 6, face: 0 }, ball: { hide: true }, marks: [lab('Soft ball = safe start', 0.0, 2.1, 6, 0.4)] },
      { cap: 'Helmet with a face guard', txt: 'Wear a helmet with a grille when batting against a hard ball, and when keeping up to the stumps. Many coaches use one for soft balls too, until the child is confident.', dur: 0.9, hold: 3.0, AG: { pose: 'batStance', x: 0, z: 6, face: 140 }, cam: { at: [0, 1.2, 6], d: 2.6, az: 345, el: 8 }, marks: [lab('Helmet + grille', 0.4, 1.6, 6, 0.2)] },
      { cap: 'Pads and gloves', txt: 'Pads protect the shins and knees. Batting gloves protect the fingers. Everything must fit: nothing loose, nothing too big.', dur: 0.9, hold: 3.0, AG: { pose: 'batStance', x: 0, z: 6, face: 100 }, cam: { at: [0, 0.8, 6], d: 3.4, az: 310, el: 8 }, marks: [lab('Pads', 0.2, 0.2, 6.4, 0.2), lab('Gloves', 0.3, 1.2, 5.6, 0.2)] },
      { cap: 'Guards for the body', txt: 'Boys and girls who face a hard ball should also wear a guard (a box or abdominal guard) and a chest guard if the coach advises. Ask your coach for the right size.', dur: 0.8, hold: 3.0, AG: { pose: 'batStance', x: 0, z: 6, face: 180 }, cam: { at: [0, 1.0, 6], d: 3.2, az: 15, el: 8 }, marks: [lab('Fitted guards for a hard ball', 0, 1.9, 6, 0.2)] },
      { cap: 'Sun and water', txt: 'Wear a sun hat when fielding, use sun cream and drink water often, especially in the heat. Take a break in the shade if your child is tired or dizzy.', dur: 0.8, hold: 3.0, AG: { pose: 'celebrate', x: 0, z: 6, face: 0 }, cam: cb(4.4, 160, 9), marks: [lab('Hat, cream, water', 0, 2.1, 6, 0.4)] },
    ],
  },

  // ------------------------------------------------------------------ BAT GRIP
  {
    id: 'grip', title: 'The batting grip', cam: { at: 'A', d: 2.8, az: 190, el: 6 },
    blurb: 'Hold the bat like a handshake with two hands close together. Light, not tight.',
    actors: pick('A'), init: { A: at(0, 6, 'batCarry', 0) },
    again: { cap: 'Open, close, again and again', reps: 4, slowRate: 0.4, txt: 'Open your fingers, close them again, and look: are the hands touching, and are both Vs still on the green line? Do it 10 times, then with your eyes shut.', steps: [
      { A: { pose: 'batLoose' }, dur: 0.5, hold: 0.25, say: 'Open the fingers', hand: { ...H_BAT, az: 135, el: 6, big: true } },
      { A: { pose: 'batShow' }, dur: 0.5, hold: 0.55, say: 'Close: hands touch, Vs in line', hand: { ...H_BAT, lit: 'edge', az: 135, el: 6, big: true } },
    ] },
    steps: [
      { cap: 'Pick the bat up', txt: 'Lay the bat on the ground, face down, handle towards you. Pick it up with both hands, like an axe. That is already almost the right grip.', dur: 0.8, hold: 2.6, A: { pose: 'batShow' }, hand: { ...H_BAT, big: true } },
      { cap: 'Top hand', txt: 'For a right-handed batter, the left hand goes on top, near the top of the handle. All four fingers go round. This hand leads the bat and keeps it straight.', dur: 0.6, hold: 3.0, A: { pose: 'batShow' }, hand: { title: 'Top hand (left)', note: 'Fingers all the way round', on: 'bat', hands: 2, az: 300, el: 6, d: 0.42, at: [0, -0.07, 0], big: true } },
      { cap: 'Bottom hand', txt: 'The right hand goes just below. The hands touch, with no gap. Hold lightly here, mostly with the thumb and the first two fingers.', dur: 0.6, hold: 3.0, A: { pose: 'batShow' }, hand: { title: 'Bottom hand (right)', note: 'Touching the top hand', on: 'bat', hands: 2, az: 300, el: 6, d: 0.42, at: [0, -0.02, 0], big: true } },
      { cap: 'Line up the Vs', txt: 'Each hand makes a V between the thumb and first finger. Both Vs sit on one line (green), between the middle of the back of the bat and its outside edge.', dur: 0.6, hold: 3.4, A: { pose: 'batShow' }, hand: { title: 'Both Vs on the green line', lit: 'edge', note: '✓ One line', on: 'bat', hands: 2, az: 135, el: 6, d: 0.46, at: [0, -0.05, 0], big: true } },
      { cap: '✗ Not like this: a gap', txt: 'With a gap, the two hands pull against each other and the bat comes down crooked. Slide the bottom hand up until they touch.', dur: 0.8, hold: 2.8, bad: true, say: 'Hands apart', A: { pose: 'batGap' }, hand: { title: 'A gap between the hands', bad: true, on: 'bat', hands: 2, az: 135, el: 6, d: 0.52, at: [0, -0.07, 0], big: true } },
      { cap: 'Light, like holding a bird', txt: 'Hold it firmly enough not to drop it but not so tight that your knuckles go white. The top hand is a little firmer. Soft hands play better shots.', dur: 1.8, hold: 2.2, A: { pose: 'batShow', via: [{ at: 0.3, pose: 'batShow' }, { at: 0.55, pose: 'batLoose' }, { at: 0.75, pose: 'batLoose' }] }, hand: { ...H_BAT, big: true } },
    ],
  },

  // ------------------------------------------------------------------ STANCE
  {
    id: 'stance', title: 'Stance and backlift', cam: cb(4.6, 215, 9),
    blurb: 'Walk in, set your feet one at a time, bend your knees, head still; then a straight backlift. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: pick('AH'), init: { AH: at(-0.35, 6.4, 'batCarry', 180) },
    steps: [
      { cap: 'Walk to the crease: right, left, right...', txt: 'Which foot first: the right foot. Step 1: right foot. Step 2: left foot. Keep stepping, one foot after the other, to your spot just behind the crease. The numbers on the ground show each step: blue = right foot, orange = left foot.', dur: 1.8, hold: 1.0, AH: { pose: 'batCarry', z: 9.0, face: 180 }, cam: { at: [0, 0.6, 8], d: 9, az: 140, el: 34 } },
      { cap: 'Turn side-on', txt: 'Turn on your toes until your left shoulder points at the bowler. Your chest now faces the side of the pitch, like standing sideways in a doorway.', dur: 0.9, hold: 2.6, AH: { pose: 'batCarry', x: -0.35, z: 9.4, face: -90 }, cam: fcam(215, 18, 4.4),
        marks: [{ t: 'arrow', pts: [[-0.7, 8.4], [-0.7, 7.2]], c: C.gold, y: 0.05, label: 'to the bowler', ly: 0.4 }] },
      { cap: 'Step 1: back foot', txt: 'Which foot first: the back (RIGHT) foot. Step 1: place it parallel to the crease, just behind the line, toes pointing across the pitch. Stand on the ball of the foot, not the heel.', foot: { f: 'R', n: 1, say: 'back foot, toes across', still: true }, dur: 0.8, hold: 3.0, AH: { pose: 'batCarry' }, cam: fcam(),
        marks: [bf(1, true, 0.2, 0), { t: 'arrow', pts: [[-0.9, 9.9], [-0.9, 9.0]], c: C.blue, y: 0.04, w: 0.04 }] },
      { cap: 'Step 2: front foot', txt: 'Step 2: place the front (LEFT) foot about a shoulder-width in front of the back foot, in line with it. Feet shoulder-width apart, toes pointing across.', foot: { f: 'L', n: 2, say: 'front, feet apart' }, dur: 0.8, hold: 3.0, AH: { pose: 'batStance' }, cam: fcam(),
        marks: [bf(1, true, 0.2, 0), bf(2, false, -0.2, 0)] },
      { cap: 'Bend your knees', txt: 'Bend your knees a little, as if you are about to sit on a high stool. Bottom back, back straight, weight on the balls of both feet, split evenly (half and half). Ready to move.', dur: 0.8, hold: 3.2, AH: { pose: 'batStanceLow' }, cam: cb(3.6, 90, 10), marks: [lab('Soft, bent knees', -0.9, 0.5, 9.4, 0.34), bf(1, true, 0.2, 0), bf(2, false, -0.2, 0)] },
      { cap: 'Head still, eyes level', txt: 'Turn your head to look at the bowler. Keep your chin level and your head still. Both eyes look over the front shoulder.', dur: 0.7, hold: 3.2, cam: { at: 'A', d: 2.4, az: 200, el: 8 }, AH: { pose: 'batStance' }, marks: [lab('Eyes level', -0.9, 1.5, 9.1, 0.34)] },
      { cap: 'Bat resting by your back toe', txt: 'Rest the bat just behind your back foot, or tap it gently. Hands relaxed. This is the "guard" position.', dur: 0.6, hold: 3.0, cam: cb(3.6, 215, 8), marks: [lab('Bat tapping', -0.1, 0.5, 9.9, 0.32)] },
      { cap: 'The backlift', txt: 'As the bowler runs in, lift the bat back and up, straight towards the stumps behind you. Hands stay close to your body. Feet do not move.', dur: 0.9, hold: 3.2, AH: { pose: 'batBacklift' }, cam: cb(4.0, 220, 8),
        marks: [{ t: 'arrow', pts: [[-0.3, 9.0], [0.05, 10.0]], c: C.good, y: 1.0, label: 'bat goes back straight', ly: 0.4 }] },
      { cap: 'Back to the stance, ready again', txt: 'After every ball, walk away, breathe, and take your stance again: back foot, front foot, bend your knees. Same set-up every ball.', dur: 0.9, hold: 2.6, AH: { pose: 'batStance' }, cam: cb(4.6, 215, 9) },
    ],
  },

  // ------------------------------------------------------------------ WATCH THE BALL
  {
    id: 'watch', title: 'Watch the ball', cam: cb(7, 235, 14),
    blurb: 'Eyes on the ball from the bowler\'s hand, and off the pitch. Play late.',
    actors: pick('AH', 'B'), init: { AH: bt('batStance'), B: bw('runBallB', -11), ball: [0.05, 1.4, -10] },
    steps: [
      { cap: 'Eyes on the hand', txt: 'Look at the bowler\'s hand as they run in. You will see the ball come out.', dur: 1.0, hold: 1.8, B: { pose: 'bowlLoad', z: -9.8 }, cam: { at: [0, 1.0, -2], d: 20, az: 120, el: 12 },
        marks: [lab('Watch the hand', 0.6, 2.8, -9.6, 0.4)] },
      { cap: 'Ball is released', txt: 'The ball leaves the hand. Keep your head still and your eyes on the ball.', dur: 0.6, hold: 1.8, B: { pose: 'bowlDeliver', z: -9.5 }, ball: { from: REL, to: [0, 1.4, -6.5], apex: 0.1, len: 0.8, trail: TR } },
      { cap: 'Watch it hit the pitch', txt: 'Look for the place where the ball bounces. This tells you how high it will come up.', dur: 0.4, hold: 2.2, B: { pose: 'bowlFollow', z: -8.2 }, ball: { from: [0, 1.4, -6.5], via: [[0, 0.04, 6]], to: [0, 0.5, 8.4], apex: [0.1, 0.2], len: 1.6, trail: TR },
        cam: { at: [0, 0.4, 7.5], d: 9, az: 100, el: 12 }, marks: [{ t: 'disc', x: 0, z: 6, r: 0.35, c: C.out, label: 'Bounce', ly: 0.5 }] },
      { cap: 'Watch it off the pitch', txt: 'Keep your eyes on the ball after the bounce. Your head leads the movement.', dur: 0.6, hold: 2.4, AH: { pose: 'defStep' }, cam: cb(4.4, 215, 10), ball: { from: [0, 0.5, 8.4], to: 'AH.bat', apex: 0.05, len: 0.6, trail: TR } },
      { cap: 'Play it late', txt: 'Let the ball come to you. Play it close to your body, under your eyes. Late is great.', dur: 0.5, hold: 3.0, AH: { via: [{ at: 0.5, pose: 'driveDown' }], pose: 'defHit' }, ball: { from: 'AH.bat', to: [0.1, 0.04, 7.9], apex: 0.05, len: 0.5, trail: TR }, marks: [lab('Hit it under your eyes', -0.5, 1.7, 8.9, 0.34)] },
    ],
  },

  // ------------------------------------------------------------------ FORWARD DEFENCE
  {
    id: 'fwddef', title: 'Forward defence', cam: cb(4.6, 215, 9),
    blurb: 'Step to the ball with the front foot, bend the front knee, head over it: a dead bat. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: pick('AH'), init: { AH: bt('batStance') },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: 'A', d: 3.6, az: 230, el: 10 }, steps: [
      { of: 'init', dur: 0.5, hold: 0.3, say: 'Ready' },
      { of: 0, dur: 0.2, hold: 0.8 },
      { of: 1, dur: 0.4, hold: 0.1, say: 'Front foot to the ball' },
      { of: 2, dur: 0.3, hold: 0, say: 'Bend the knee, soft hands', ball: { from: [0, 0.35, 8.7], to: 'AH.bat', apex: 0.02, len: 0.06, t: 0.24, trail: '#ffd23f' } },
      { of: 3, dur: 0.1, hold: 0.9 },
      { of: 4, dur: 0.6, hold: 0.3, say: 'Back to your stance' },
    ] },
    steps: [
      { cap: 'Stance, eyes on the ball', txt: 'A full ball is pitching close to you. Stay balanced, knees bent, and watch it.', dur: 0.6, hold: 1.8, ball: { from: REL, via: [[0, 0.04, 7.8]], to: [0, 0.35, 8.7], apex: [0.5, 0.12], len: 1.6, trail: TR }, marks: [bf(1, true, 0.2, 0), bf(2, false, -0.2, 0)] },
      { cap: 'Step 1: front foot to the ball', txt: 'Which foot first: the front (LEFT) foot. Step 1: move the front foot forward, to where the ball will land, toes pointing at the bowler. The back foot stays where it is.', foot: { f: 'L', n: 1, say: 'front foot, to the ball' }, dur: 0.8, hold: 2.8, AH: { pose: 'defStep' }, cam: fcam(),
        marks: [bf(null, true, 0.2, 0), bf(1, false, -0.4, -0.05), { t: 'arrow', pts: [[-0.35, 9.2], [-0.35, 8.8]], c: C.blue, y: 0.04, w: 0.05 }] },
      { cap: 'Step 2: bend the front knee, head over it', txt: 'Step 2: bend your front knee so your head goes over it and over the ball. Your back leg stays long, the back foot stays flat on the ground. Bend your knees, do not lean from the waist alone.', dur: 0.5, hold: 3.0, AH: { via: [{ at: 0.5, pose: 'driveDown' }], pose: 'defHit', z: 9.24 }, ball: { from: [0, 0.35, 8.7], to: 'AH.bat', apex: 0.05, len: 0.5, trail: TR }, cam: cb(3.6, 230, 12),
        marks: [bf(null, true, 0.22, 0), bf(1, false, -0.55, -0.05), lab('Bent front knee', -0.9, 0.6, 8.9, 0.32)] },
      { cap: 'Soft hands: a dead bat', txt: 'Hold the bat lightly so the ball drops down in front of you. Tilt the face slightly down. The bat is next to the front pad, with no gap.', dur: 0.5, hold: 3.2, ball: { from: 'AH.bat', to: [0.1, 0.04, 8.2], apex: 0.04, len: 0.5, trail: TR }, marks: [lab('Ball drops dead', 0.5, 0.8, 8.3, 0.34)] },
      { cap: 'Step 3: back to your stance', txt: 'Hold the finish for a second: head still, bat by the pad. Then Step 3: bring the LEFT (front) foot back to the stance. Same feet, same knees, ready for the next ball.', foot: { f: 'L', n: 3, say: 'back to the stance' }, dur: 0.8, hold: 3.0, AH: { pose: 'batStance', z: 9.4 }, cam: fcam(), marks: [bf(2, true, 0.2, 0), bf(1, false, -0.2, 0)] },
    ],
  },

  // ------------------------------------------------------------------ BACK-FOOT DEFENCE
  {
    id: 'backdef', title: 'Back-foot defence', cam: cb(4.6, 215, 9),
    blurb: 'For a shorter ball: step back and across with the back foot first, bat straight in front of the eyes. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: pick('AH'), init: { AH: bt('batStance') },
    steps: [
      { cap: 'It is a shorter ball', txt: 'The ball bounces further away from you. You cannot reach it with a forward step, so go back.', dur: 0.6, hold: 1.8, ball: { from: REL, via: [[0, 0.04, 5.8]], to: [0, 0.9, 8.6], apex: [0.5, 0.2], len: 1.7, trail: TR }, marks: [bf(1, true, 0.2, 0), bf(2, false, -0.2, 0)] },
      { cap: 'Step 1: back foot back and across', txt: 'Which foot first: the back (RIGHT) foot. Step 1: move it back and a little across, towards the stumps. Bring the bat up. Keep your knees bent.', foot: { f: 'R', n: 1, say: 'back and across' }, dur: 0.8, hold: 2.8, AH: { pose: 'backFirst', z: 9.55 }, cam: fcam(),
        marks: [bf(1, true, 0.3, 0, -0.35, 9.55), bf(2, false, -0.2, 0, -0.35, 9.55), { t: 'arrow', pts: [[-0.9, 9.6], [-0.9, 9.9]], c: C.blue, y: 0.04, w: 0.05 }] },
      { cap: 'Step 2: front foot follows', txt: 'Step 2: slide the front (LEFT) foot back a little to keep your balance. Your weight is on the balls of both feet, and your eyes stay level.', foot: { f: 'L', n: 2, say: 'slides back a little' }, dur: 0.8, hold: 2.8, AH: { pose: 'backSet', z: 9.55 }, cam: fcam(),
        marks: [bf(1, true, 0.3, 0, -0.35, 9.55), bf(2, false, -0.12, 0, -0.35, 9.55)] },
      { cap: 'Step 3: bat straight, in front of the eyes', txt: 'Get your eyes behind the ball. Keep the bat straight and the top elbow high. Bend your knees a little more to get your head down to the ball.', dur: 0.5, hold: 3.0, AH: { via: [{ at: 0.5, pose: 'driveDown' }], pose: 'backDefHit', z: 9.55 }, ball: { from: [0, 0.9, 8.6], to: 'AH.bat', apex: 0.03, len: 0.4, trail: TR }, cam: cb(3.8, 230, 10) },
      { cap: 'Soft hands again', txt: 'Hold lightly so the ball drops close to your feet. Play it under your eyes. Then step back to your stance: LEFT foot (front) first, then the RIGHT foot.', foot: [{ f: 'L', n: 1, say: 'goes back first', still: true }, { f: 'R', n: 2, say: 'then the back foot', still: true }], dur: 0.8, hold: 3.0, ball: { from: 'AH.bat', to: [0.1, 0.04, 8.3], apex: 0.2, len: 0.5, trail: TR }, marks: [lab('Ball drops safely', 0.5, 0.8, 8.4, 0.34)] },
    ],
  },

  // ------------------------------------------------------------------ STRAIGHT DRIVE
  {
    id: 'straight', title: 'The straight drive', cam: cb(3.4, 215, 9),
    blurb: 'Step to the pitch of the ball, bend the front knee, swing straight through and finish high. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: pick('AH', 'B'), init: { AH: bt('batStance'), B: bw('bowlFollow', -8.6) },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: 'A', d: 3.6, az: 215, el: 8 }, steps: [
      { of: 'init', dur: 0.5, hold: 0.3, say: 'Ready' },
      { of: 0, dur: 0.2, hold: 0.5 },
      { of: 1, dur: 0.35, hold: 0.05, say: 'Bat back' },
      { of: 2, dur: 0.4, hold: 0, say: 'Front foot to the ball' },
      { of: 3, dur: 0.2, hold: 0, say: 'Swing straight', ball: { from: [0, 0.5, 8.8], to: 'AH.bat', apex: 0.03, len: 0.06, t: 0.14, trail: '#ffd23f' } },
      { of: 4, dur: 0.06, hold: 0 },
      { of: 5, dur: 0.4, hold: 0.9, say: 'Finish high, balanced', ball: undefined },
    ] },
    steps: [
      { cap: 'A full, straight ball', txt: 'The ball is pitching up, in line with the stumps. This is the one to drive.', dur: 0.6, hold: 1.8, ball: { from: REL, via: [[0, 0.04, 7.6]], to: [0, 0.5, 8.8], apex: [0.5, 0.1], len: 1.6, trail: TR }, marks: [bf(1, true, 0.2, 0), bf(2, false, -0.2, 0)] },
      { cap: 'Backlift, knees bent', txt: 'Bend your knees a little and lift the bat straight back. Your feet are still in their stance.', dur: 0.6, hold: 2.2, AH: { pose: 'driveBack' } },
      { cap: 'Step 1: front foot to the pitch of the ball', txt: 'Which foot first: the front (LEFT) foot. Step 1: step it to where the ball will bounce, toes pointing at the bowler, head leading.', foot: { f: 'L', n: 1, say: 'to the bounce' }, dur: 0.8, hold: 2.8, AH: { pose: 'driveStep' }, cam: fcam(),
        marks: [bf(null, true, 0.22, 0), bf(1, false, -0.38, -0.05), { t: 'arrow', pts: [[-0.35, 9.2], [-0.35, 8.7]], c: C.blue, y: 0.04, w: 0.05 }] },
      { cap: 'Step 2: bend the front knee, swing straight', txt: 'Step 2: bend the front knee so your head is over the ball. Swing the bat down in a straight line. Hands lead. Your back foot stays on the ground.', dur: 0.5, hold: 3.0, AH: { via: [{ at: 0.5, pose: 'driveDown' }], pose: 'driveHit', z: 9.24 }, ball: { from: [0, 0.5, 8.8], to: 'AH.bat', apex: 0.03, len: 0.5, trail: TR }, cam: cb(3.8, 230, 10),
        marks: [bf(null, true, 0.26, 0), bf(1, false, -0.5, -0.05)] },
      { cap: 'Ball goes back past the bowler', txt: 'Hit the ball along the ground, straight back down the pitch. Staying on the ground is safe.', dur: 0.4, hold: 3.0, ball: { from: 'AH.bat', to: [0, 0.05, -6], apex: 0.05, len: 1.2, trail: TR }, cam: { at: [0, 0.5, 2], d: 22, az: 130, el: 18 },
        marks: [{ t: 'arrow', pts: [[0, 8.4], [0, -6]], c: C.good, y: 0.05, w: 0.12, label: 'straight drive', ly: 0.5 }] },
      { cap: 'Step 3: finish high, balanced', txt: 'Step 3: let the bat swing up over your front shoulder and the back heel lift, toes on the ground. Hold the finish for a second: balanced and tall.', dur: 0.6, hold: 3.0, AH: { via: [{ at: 0.35, pose: 'driveThru' }], pose: 'driveFollow', z: 9.24 }, cam: cb(4.2, 215, 8), ball: { hide: true } },
    ],
  },

  // ------------------------------------------------------------------ OFF DRIVE AND ON DRIVE
  {
    id: 'drives', title: 'Off drive and on drive', cam: { at: [0, 0, 5], d: 22, az: 0, el: 80 },
    blurb: 'The same shot aimed to either side of the bowler. See the directions on the ground plan.',
    actors: pick('AH'), init: { AH: bt('driveHit') },
    steps: [
      { cap: 'Straight drive: down the middle', txt: 'The ball goes back past the bowler. The bat swings through towards the bowler.', dur: 0.7, hold: 2.6, AH: { via: [{ at: 0.5, pose: 'driveDown' }], pose: 'driveHit', x: -0.45, z: 9.2, face: -90 }, ball: { from: 'AH.bat', to: [0, 0.05, -4], apex: 0.05, len: 1.0, trail: TR },
        marks: [{ t: 'arrow', pts: [[-0.4, 8.4], [0, -6]], c: C.good, w: 0.14, label: 'straight', ly: 0.5 }] },
      { cap: 'Off drive: to the off side', txt: 'For a ball on or outside the off stump, step towards where it pitches and swing through to the off side (the side your chest faces). Open the front shoulder a little.', dur: 0.8, hold: 3.0, AH: { via: [{ at: 0.5, pose: 'driveDown' }], pose: 'driveHit', x: -0.4, z: 9.2, face: -125 }, ball: { from: 'AH.bat', to: [7, 0.05, 3.5], apex: 0.05, len: 1.0, trail: TR },
        marks: [{ t: 'arrow', pts: [[-0.4, 8.6], [7, 3.5]], c: C.blue, w: 0.14, label: 'off drive', ly: 0.5 }] },
      { cap: 'On drive: to the leg side', txt: 'For a ball on the stumps or leg stump, step towards the line of the ball and swing through to the leg side (in front of square on the leg side). Head over the ball.', dur: 0.8, hold: 3.0, AH: { via: [{ at: 0.5, pose: 'driveDown' }], pose: 'driveHit', x: -0.5, z: 9.2, face: -55 }, ball: { from: 'AH.bat', to: [-7, 0.05, 3.5], apex: 0.05, len: 1.0, trail: TR },
        marks: [{ t: 'arrow', pts: [[-0.5, 8.6], [-7, 3.5]], c: C.gold, w: 0.14, label: 'on drive', ly: 0.5 }] },
      { cap: 'Head over, eyes on the ball', txt: 'In every drive the head leads and stays still. Keep the ball on the ground and in front of the wicket.', dur: 0.8, hold: 3.2, AH: { via: [{ at: 0.5, pose: 'driveDown' }], pose: 'driveHit', x: -0.45, z: 9.2, face: -90 },
        marks: [{ t: 'arrow', pts: [[-0.4, 8.6], [-7, 3.5]], c: C.gold, w: 0.1 }, { t: 'arrow', pts: [[-0.4, 8.6], [7, 3.5]], c: C.blue, w: 0.1 }, { t: 'arrow', pts: [[-0.4, 8.6], [0, -6]], c: C.good, w: 0.1 }] },
    ],
  },

  // ------------------------------------------------------------------ PULL
  {
    id: 'pull', title: 'The pull shot', cam: cb(5, 215, 9),
    blurb: 'For a short ball at body height: back foot back and across, pivot, and swing across. Always with a helmet. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: pick('AH'), init: { AH: bt('batStance') },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: 'A', d: 3.8, az: 215, el: 9 }, steps: [
      { of: 'init', dur: 0.5, hold: 0.3, say: 'Ready' },
      { of: 0, dur: 0.2, hold: 0.9 },
      { of: 1, dur: 0.5, hold: 0.15, say: 'Back foot back and across' },
      { of: 2, dur: 0.25, hold: 0, say: 'Pivot and turn', ball: { from: [0, 1, 8.6], to: 'AH.bat', apex: 0.02, len: 0.06, t: 0.19, trail: '#ffd23f' } },
      { of: 3, dur: 0.06, hold: 0 },
      { of: 4, dur: 0.4, hold: 0.9, say: 'Finish and look', ball: undefined },
    ] },
    steps: [
      { cap: 'Helmet on, ball is short', txt: 'The pull is for a short ball that bounces up to about your waist or chest. Wear a helmet and use a soft ball when learning.', dur: 0.6, hold: 2.2, ball: { from: REL, via: [[0, 0.04, 4.8]], to: [0, 1.0, 8.6], apex: [0.6, 0.3], len: 1.8, trail: TR }, marks: [bf(1, true, 0.2, 0), bf(2, false, -0.2, 0)] },
      { cap: 'Step 1: back foot back and across', txt: 'Which foot first: the back (RIGHT) foot. Step 1: move it back and across towards the stumps. Bend your knees, lift the bat high with the elbows up.', foot: { f: 'R', n: 1, say: 'back and across' }, dur: 0.8, hold: 2.8, AH: { pose: 'pullSet', z: 9.55 }, cam: fcam(),
        marks: [bf(1, true, 0.34, 0.05, -0.35, 9.55), bf(2, false, -0.1, 0, -0.35, 9.55)] },
      { cap: 'Step 2: pivot on the back foot and turn', txt: 'Step 2: spin on the ball of the RIGHT (back) foot, like turning a key, so your chest and front foot turn towards the leg side. Knees stay bent. Swing the bat across and a little down, hands through at chest height.', foot: { f: 'R', n: 2, say: 'spins on the toes', still: true }, dur: 0.8, hold: 3.0, AH: { via: [{ at: 0.5, pose: 'pullComing' }], pose: 'pullHit', z: 9.55 }, ball: { from: [0, 1.0, 8.6], to: 'AH.bat', apex: 0.02, len: 0.45, trail: TR }, cam: fcam(120, 40, 3.6),
        marks: [bf(1, true, 0.3, 0.08, -0.35, 9.55)] },
      { cap: 'Keep it on the ground', txt: 'Roll the wrists over the ball so it goes down along the ground to the leg side. A ball hit in the air can be caught.', dur: 0.4, hold: 2.8, ball: { from: 'AH.bat', to: [-8, 0.05, 7], apex: 0.1, len: 1.0, trail: TR }, cam: { at: [0, 0.5, 6], d: 24, az: 60, el: 25 },
        marks: [{ t: 'arrow', pts: [[-0.4, 8.8], [-8, 7]], c: C.gold, w: 0.12, label: 'pull', ly: 0.5 }] },
      { cap: 'Step 3: finish and look', txt: 'The bat finishes across your body. Step 3: stay balanced on the back foot with the knees bent. Keep your eyes on the ball until it has gone.', dur: 0.6, hold: 3.0, AH: { pose: 'pullFollow', z: 9.55 }, cam: cb(4.4, 215, 8), ball: { hide: true } },
    ],
  },

  // ------------------------------------------------------------------ CUT
  {
    id: 'cut', title: 'The cut shot', cam: cb(5, 215, 9),
    blurb: 'For a short ball that is wide outside off stump: back foot back, then cut it away square. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: pick('AH'), init: { AH: bt('batStance') },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: 'A', d: 3.8, az: 215, el: 9 }, steps: [
      { of: 'init', dur: 0.5, hold: 0.3, say: 'Ready' },
      { of: 0, dur: 0.2, hold: 0.9 },
      { of: 1, dur: 0.5, hold: 0.15, say: 'Back foot back, bat high' },
      { of: 2, dur: 0.25, hold: 0, say: 'Still, then swing', ball: { from: [1.2, 0.9, 8.6], to: 'AH.bat', apex: 0.02, len: 0.06, t: 0.19, trail: '#ffd23f' } },
      { of: 3, dur: 0.06, hold: 0 },
      { of: 4, dur: 0.4, hold: 0.9, say: 'Finish balanced', ball: undefined },
    ] },
    steps: [
      { cap: 'Short and wide', txt: 'This ball is short and well outside the off stump. You cannot defend it easily, so cut it. Start this shot at Intermediate level.', dur: 0.6, hold: 2.2, ball: { from: REL, via: [[1.2, 0.04, 5.0]], to: [1.2, 0.9, 8.6], apex: [0.5, 0.25], len: 1.8, trail: TR }, marks: [bf(1, true, 0.2, 0), bf(2, false, -0.2, 0)] },
      { cap: 'Step 1: back foot back, bat high', txt: 'Which foot first: the back (RIGHT) foot. Step 1: go back and a little across. Bend your knees, lift the bat high, wrists cocked, so you can bring it down on the ball.', foot: { f: 'R', n: 1, say: 'back and across' }, dur: 0.8, hold: 2.8, AH: { pose: 'cutSet', z: 9.55 }, cam: fcam(),
        marks: [bf(1, true, 0.34, 0, -0.35, 9.55), bf(2, false, -0.1, 0, -0.35, 9.55)] },
      { cap: 'Step 2: stay still, then swing', txt: 'Step 2: wait with your weight on the back foot and the knees bent. Let the ball come close, then swing the bat down and across at it, arms extended. Hit it late with the middle of the bat.', dur: 0.5, hold: 3.0, AH: { via: [{ at: 0.5, pose: 'cutComing' }], pose: 'cutHit', z: 9.55 }, ball: { from: [1.2, 0.9, 8.6], to: 'AH.bat', apex: 0.02, len: 0.45, trail: TR }, cam: cb(3.8, 215, 10) },
      { cap: 'Ball goes square on the off side', txt: 'The ball goes out to the off side, behind point. Hit down so it stays on the ground.', dur: 0.4, hold: 2.8, ball: { from: 'AH.bat', to: [8, 0.05, 9.4], apex: 0.1, len: 1.0, trail: TR }, cam: { at: [0, 0.5, 6], d: 24, az: 20, el: 30 },
        marks: [{ t: 'arrow', pts: [[0.3, 8.8], [8, 9.4]], c: C.blue, w: 0.12, label: 'cut', ly: 0.5 }] },
      { cap: 'Step 3: finish balanced', txt: 'Step 3: the bat finishes low on the off side. Keep your knees bent and stay balanced, then look up to see where the ball went.', dur: 0.6, hold: 3.0, AH: { pose: 'cutFollow', z: 9.55 }, cam: cb(4.4, 215, 8), ball: { hide: true } },
    ],
  },

  // ------------------------------------------------------------------ RUNNING BETWEEN THE WICKETS
  {
    id: 'running', title: 'Running between the wickets', cam: { at: [0, 0.5, 0], d: 24, az: 100, el: 24 },
    blurb: 'Call "Yes", "No" or "Wait". Start low, run with the bat in your hand, brake, and slide it in.',
    actors: pick('AH', 'A2H', 'B'), init: { AH: bt('batStance'), A2H: at(0.9, -9.3, 'nonStriker', 0), B: bw('bowlFollow', -8.4) },
    steps: [
      { cap: 'Two batters, two ends', txt: 'One batter faces the ball (the striker). The other waits at the bowler\'s end (the non-striker). They swap ends to score a run.', dur: 0.8, hold: 2.8, marks: [lab('Striker', -0.35, 2.4, 9.4, 0.36), lab('Non-striker', 0.9, 2.4, -9.8, 0.36)] },
      { cap: 'Hit it and call', txt: 'If the ball goes into a gap, the batter who can see the ball makes the call: "Yes!", "No!" or "Wait!". Call loudly and early.', dur: 0.6, hold: 2.6, AH: { via: [{ at: 0.5, pose: 'driveDown' }], pose: 'defHit' }, ball: { from: REL, to: [-4, 0.05, 6], apex: 0.2, len: 1.2, trail: TR }, A2H: { pose: 'nonStriker', hy: 0 },
        marks: [lab('"Yes!"', -0.6, 2.2, 9.4, 0.5)] },
      { cap: 'Get low and lean: ready to go', txt: 'Step 1: turn your front foot towards the other end and bend your knees. Lean your chest forward, with the bat in your hand nearest the stumps. Ready, like a sprinter.', dur: 0.8, hold: 2.8, AH: { pose: 'runBatReady', x: -0.2, z: 9.2, face: 0 }, A2H: { pose: 'runBatReady', x: 0.9, z: -9.3, face: 180 }, cam: fcam(60, 36, 4),
        footprints: false, marks: [fpm(1, false, -0.2, 9.2, 0, -0.12, -0.12), fpm(2, true, -0.2, 9.2, 0, 0.12, 0.1)] },
      { cap: 'Push off: short, quick first steps', txt: 'Which foot first: the back (right) foot pushes off. Step 1, Step 2, Step 3: take short, quick steps and stay low for the first three, then stand tall and run. Pump your arms.', dur: 1.0, hold: 0.6, AH: { pose: 'runBatA', x: 0.1, z: 7.2, face: 0 }, A2H: { pose: 'runBatB', x: 0.9, z: -7.3, face: 180 }, cam: { at: [0.3, 0.5, 5], d: 12, az: 80, el: 30 } },
      { cap: 'Run, bat in hand', txt: 'Both batters run in a straight line. Carry the bat in the hand nearest the wicket, pointing forward. Do not drag it. Take long, smooth strides: right, left, right, left. The numbers show every step.', dur: 1.8, hold: 1.4, AH: { pose: 'runBatB', x: 0.6, z: -4, face: 0 }, A2H: { pose: 'runBatA', x: 1.4, z: 4, face: 180 }, B: { x: 5, z: -5, pose: 'fieldReady', face: 90 }, cam: { at: [0, 0.5, 0], d: 24, az: 100, el: 24 },
        marks: [{ t: 'arrow', pts: [[0.8, 8.6], [0.8, -8.4]], c: C.good, w: 0.1, y: 0.05 }, { t: 'arrow', pts: [[1.5, -8.4], [1.5, 8.6]], c: C.blue, w: 0.1, y: 0.05 }] },
      { cap: 'Pass on the same side, eyes on the ball', txt: 'The two batters pass each other on different sides so they do not bump. Keep an eye on where the ball is. Keep your steps quick and your head up.', dur: 1.2, hold: 1.6, AH: { pose: 'runBatA', x: 0.6, z: -8, face: 0 }, A2H: { pose: 'runBatB', x: 1.4, z: 8, face: 180 } },
      { cap: 'Brake: shorten your last steps', txt: 'Step 1: shorten the second-last step. Step 2: shorten the last step and sink your hips. Bend your knees and lean back a little, so you can stop without falling over.', dur: 0.7, hold: 2.6, AH: { pose: 'brakeStep', x: 0.6, z: -9.0, face: 0 }, A2H: { pose: 'brakeStep', x: 1.4, z: 8.6, face: 180 }, cam: { at: [0.6, 0.3, -9], d: 6, az: 70, el: 20 }, footprints: false },
      { cap: 'Slide the bat in', txt: 'Reach the crease with the bat. Put the bat down over the line and slide it in along the ground, as you make the last stride. Run the bat in, do not jump.', dur: 0.8, hold: 3.0, AH: { pose: 'slideBat', x: 0.6, z: -9.5 }, A2H: { pose: 'slideBat', x: 1.4, z: 9.0, face: 180 }, footprints: false, cam: { at: [0.6, 0.3, -9.5], d: 5, az: 40, el: 15 } },
      { cap: 'Turn, look, and go again?', txt: 'Step 1: plant the foot nearest the crease and turn towards the ball. Step 2: bend your knees and decide. Call again if you can run another one. If the ball is close to the stumps, stay in.', dur: 0.8, hold: 3.0, AH: { pose: 'nonStriker', x: 0.6, z: -9.5, face: 0 }, A2H: { pose: 'nonStriker', x: 1.4, z: 9.0, face: 180 }, cam: { at: [0, 0.5, 0], d: 28, az: 100, el: 30 } },
    ],
  },

  // ------------------------------------------------------------------ BOWLING GRIP
  {
    id: 'bowlgrip', title: 'The bowling grip', cam: { at: 'A', d: 2.4, az: 200, el: 10 },
    blurb: 'Hold the ball in the fingers, seam up, with a loose wrist.',
    actors: pick('A'), init: { A: at(0, 6, 'ballGrip', 0) },
    steps: [
      { cap: 'Hold the ball in your fingers', txt: 'Hold it in the fingers, not squashed in the palm. A small gap between the ball and the palm lets it come out smoothly.', dur: 0.8, hold: 3.0, A: { pose: 'ballGrip' }, hand: { title: 'In the fingers', note: 'Gap under the ball', az: 90, el: 4, on: 'seamHand', d: 0.46, at: [0, 0.085, -0.03], big: true } },
      { cap: 'Find the seam', txt: 'The seam is the raised stitching. Put your first two fingers on top of the ball, one on each side of the seam, about a finger apart.', dur: 0.6, hold: 3.0, A: { pose: 'ballGrip' }, hand: { title: 'Two fingers beside the seam', note: '✓ Seam in the middle', az: 0, el: 40, on: 'seamHand', d: 0.46, at: [0, 0.085, -0.03], big: true } },
      { cap: 'Thumb underneath', txt: 'Your thumb rests under the ball for support. The other two fingers tuck gently to the side.', dur: 0.6, hold: 3.0, A: { pose: 'ballGrip' }, hand: { title: 'Thumb underneath', note: 'On the seam, side of the thumb', az: 180, el: -12, on: 'seamHand', d: 0.46, at: [0, 0.085, -0.03], big: true } },
      { cap: 'Smooth and loose', txt: 'Do not squeeze. Keep the wrist loose and let the ball roll off the fingers. Start slowly, and with a soft ball.', dur: 0.8, hold: 3.0, A: { pose: 'ballGrip' }, hand: { title: 'Loose wrist', note: 'The ball rolls off two fingers', az: 30, el: 30, on: 'seamHand', d: 0.46, at: [0, 0.085, -0.03], big: true } },
    ],
  },

  // ------------------------------------------------------------------ RUN-UP AND ACTION
  {
    id: 'runup', title: 'Run-up and bowling action', cam: { at: 'B', d: 8, az: 90, el: 10 },
    blurb: 'A smooth run-up with counted steps, then jump, load, deliver, and a safe follow-through. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: pick('B'), init: { B: bw('runBallA', -14.6) },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0.4, 1.0, -11.5], d: 9, az: 90, el: 8 }, steps: [
      { of: 'init', dur: 0.5, hold: 0.3 },
      { of: 1, dur: 1.1, hold: 0, say: 'Run in' },
      { of: 2, hold: 0, say: 'Jump, land on the back foot' },
      { of: 4, dur: 0.25, hold: 0.05, say: 'Front foot, high arm' },
      { of: 5, dur: 0.9, hold: 0.6, say: 'Keep running', ball: undefined },
    ] },
    steps: [
      { cap: 'Start tall, ball in both hands', txt: 'Stand at the start of your run-up, tall and relaxed, with the ball held in both hands in front of your chest. Knees soft. Look at the batter.', dur: 0.8, hold: 1.8, B: { pose: 'runBallA', z: -14.6 }, cam: { at: 'B', d: 8, az: 90, el: 10 } },
      { cap: 'Run in: 4 steps', txt: 'Which foot first: the RIGHT foot. Step 1 (right), Step 2 (left), Step 3 (right), Step 4 (left). Short, smooth steps in a straight line. The numbers on the ground are your steps; Step 4 is the LEFT foot, the take-off foot. Do the same 4 steps every ball.', foot: [{ f: 'R', n: 1, say: 'short step', u: .33 }, { f: 'L', n: 2, say: 'smooth', u: .5 }, { f: 'R', n: 3, say: 'run on' }, { f: 'L', n: 4, say: 'take-off foot' }], dur: 2.4, hold: 1.2, B: { pose: 'runBallB', z: -12.4 }, cam: { at: [0, 0.8, -13], d: 9, az: 90, el: 22 } },
      { cap: 'Jump: push off the left foot', txt: 'Step 5: take a small bound off the LEFT foot (footprint 4). Bend your knee and push up off the toes, so both feet leave the ground for a moment. You will land on the RIGHT foot. In the air, turn your chest so your left shoulder points at the batter, and bring both arms up. Keep it low and smooth.', foot: [{ f: 'L', say: 'pushes off', off: true }, { f: 'R', say: 'lands first' }], hold: 0.5, B: { pose: 'bowlLoad', z: -11.1, jump: { h: 0.12, off: 'L', land: 'R', air: 'bowlBound', pose: 'bowlLoad', run: true, loadTime: 0.2, rise: 0.2 } }, footprints: false, cam: { at: [0, 0.9, -11.8], d: 5, az: 90, el: 10 } },
      { cap: 'Land loaded on the right foot', txt: 'Step 6: land on your RIGHT (back) foot first, toes pointing across, with the knee bent over the toes to soak up the landing. Your left arm reaches up at the target. Eyes on the batter. Say it: jump, load.', foot: { f: 'R', say: 'back foot down, knee bent', still: true }, dur: 0.8, hold: 2.6, B: { pose: 'bowlLoad', z: -11.1 }, footprints: false, cam: { at: [0, 0.2, -11.1], d: 4.0, az: 62, el: 38 },
        marks: [fpm(5, true, 0, -11.1, 180, 0.18, 0.06), lab('Left arm high, eyes up', 0, 2.8, -11.1, 0.36)] },
      { cap: 'Deliver: front foot plants, high arm', txt: 'Step 7: plant the front (LEFT) foot firmly, leg strong. At the same time, swing the bowling arm up past the ear, as straight and as high as you can. Pull the left arm into your side. Jump, load, deliver.', foot: { f: 'L', say: 'front foot, plant it firmly' }, dur: 0.8, hold: 2.8, B: { pose: 'bowlDeliver', z: -10.4 }, footprints: false, ball: { from: 'B.hand', to: [0, 1.4, -6], apex: 0.2, len: 0.9, trail: TR }, cam: { at: [0, 0.5, -10.4], d: 4.2, az: 62, el: 38 },
        marks: [fpm(5, true, 0, -11.1, 180, 0.18, 0.06), fpm(6, false, 0, -10.4, 180, -0.1, -0.42), lab('High arm', 0.5, 2.9, -10.4, 0.36)] },
      { cap: 'Follow through: 3 more steps, off the pitch', txt: 'Keep running after you let go: Step 1, Step 2, Step 3 (numbers on the ground), and move off to the side. Never run down the middle of the pitch, as the batter\'s area must stay smooth.', dur: 1.2, hold: 2.4, B: { pose: 'bowlFollow', z: -8.6, x: 1.9 }, ball: { hide: true }, cam: { at: [0, 0.8, -9.8], d: 9, az: 100, el: 24 }, marks: [{ t: 'arrow', pts: [[0.2, -10.2], [2.2, -7.9]], c: C.out, y: 0.05, label: 'run off to the side', ly: 0.5 }] },
    ],
  },

  // ------------------------------------------------------------------ LINE AND LENGTH
  {
    id: 'length', title: 'Line and length', cam: { at: [0, 0.5, 6], d: 20, az: 110, el: 22 },
    blurb: 'Where the ball bounces: yorker, full, good length and short. And the line on the stumps.',
    actors: pick('B', 'AH'), init: { B: bw('bowlFollow', -8.6), AH: bt('batStance') },
    steps: [
      { cap: 'Line: aim at the stumps', txt: 'Line is the side-to-side direction. A good line is at the stumps, or just outside off stump. It makes the batter play.', dur: 0.7, hold: 3.0, cam: { at: [0, 0.5, 4], d: 24, az: 180, el: 24 },
        marks: [{ t: 'zone', x0: -0.18, z0: -2, x1: 0.35, z1: 10, c: C.good, o: 0.4, label: 'Good line', ls: 0.6 }, { t: 'zone', x0: 1.2, z0: -2, x1: 2.8, z1: 10, c: C.out, o: 0.3, label: 'Too wide', ls: 0.5 }] },
      { cap: 'Length: where it bounces', txt: 'Length is how far down the pitch the ball bounces. These distances are for a full-size pitch. On a shorter pitch, bring all of them closer to the batter.', dur: 0.8, hold: 3.2, cam: { at: [0, 0.5, 4], d: 24, az: 105, el: 30 },
        marks: [{ t: 'zone', x0: -1, z0: 8.8, x1: 1, z1: 9.8, c: C.gold, o: 0.55, label: 'Yorker', ls: 0.4 }, { t: 'zone', x0: -1, z0: 7.4, x1: 1, z1: 8.8, c: C.good, o: 0.4, label: 'Full', ls: 0.4 }, { t: 'zone', x0: -1, z0: 5.2, x1: 1, z1: 7.4, c: C.blue, o: 0.4, label: 'Good length', ls: 0.4 }, { t: 'zone', x0: -1, z0: 2, x1: 1, z1: 5.2, c: C.out, o: 0.4, label: 'Short', ls: 0.4 }] },
      { cap: 'Yorker: at the feet', txt: 'A yorker lands right at the batter\'s toes. It is hard to hit. It needs practice, so try it with a soft ball first.', dur: 0.7, hold: 2.6, ball: dlv(9.1, [0, 0.05, 10.0], { apex: [0.45, 0.08], len: 1.5 }), marks: [{ t: 'disc', x: 0, z: 9.1, r: 0.3, c: C.gold }] },
      { cap: 'Good length: makes the batter think', txt: 'A good length is not full enough to drive and not short enough to pull. The batter is unsure whether to go forward or back.', dur: 0.7, hold: 2.6, ball: dlv(6.3, [0, 0.55, 9.4], { apex: [0.5, 0.2], len: 1.6 }), marks: [{ t: 'disc', x: 0, z: 6.3, r: 0.3, c: C.blue }] },
      { cap: 'Short: bounces high', txt: 'A short ball bounces up near the batter\'s chest. For young players, short balls are not fun. Bowl mostly full and good length.', dur: 0.7, hold: 2.6, ball: dlv(3.8, [0, 1.3, 9.4], { apex: [0.5, 0.5], len: 1.8 }), marks: [{ t: 'disc', x: 0, z: 3.8, r: 0.3, c: C.out }] },
    ],
  },

  // ------------------------------------------------------------------ FIELDING: READY, PICK UP
  {
    id: 'fieldready', title: 'Fielding: ready and pick-up', cam: { at: [0, 0.9, 4], d: 9.5, az: 78, el: 10 },
    blurb: 'Ready position, a small hop, quick steps to the ball, and a clean pick-up. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: pick('A', 'P'), init: { A: at(0, 6, 'fieldWalk', 0), P: at(0, 2, 'feedUnder', 180) },
    steps: [
      { cap: 'Ready position: feet and knees', txt: 'Step 1: put your feet wider than your shoulders, toes pointing forward. Step 2: bend your knees and sit your hips back a little. Step 3: lean forward so your weight is on the balls of your feet. Hands low and ready. Watch the batter.', foot: { f: 'B', say: 'wider than your shoulders', still: true }, dur: 0.8, hold: 3.0, A: { pose: 'fieldReady' }, cam: fcam(60, 38, 3.6),
        marks: [fpm(1, true, 0, 6, 0, 0.22, 0), fpm(2, false, 0, 6, 0, -0.22, 0), lab('Ready!', 0.9, 1.6, 6, 0.4)] },
      { cap: 'Split step: a tiny hop as the ball is hit', txt: 'As the batter hits the ball, do a split step: a tiny hop, and land on both feet at the same time, with your knees bent. This wakes your legs up, so you can go in any direction.', foot: { f: 'B', say: 'tiny hop, land together' }, hold: 0.5, A: { pose: 'splitLand', jump: { h: 0.05, air: 'splitStep', loadTime: 0.16, rise: 0.2 } }, cam: { at: [0, 0.9, 6], d: 4.2, az: 70, el: 12 } },
      { cap: 'Land and go', txt: 'Land on both feet at once, knees bent and wide. Then push off whichever foot is closest to the ball.', dur: 0.3, hold: 1.8, A: { pose: 'splitLand' } },
      { cap: 'The ball is hit your way: quick steps', txt: 'Which foot first: the foot on the side of the ball pushes off. Step 1, Step 2, Step 3: take quick steps in, and keep your eyes on the ball. Stay low, do not stand up tall.', dur: 0.9, hold: 1.2, A: { pose: 'fieldWalk', z: 4.6 }, P: { pose: 'feedUnder' }, ball: { from: 'P.hand', to: [0, 0.05, 4.2], apex: 0.1, len: 1.0, trail: TR }, cam: { at: [0, 0.9, 5], d: 7, az: 78, el: 24 } },
      { cap: 'Get in line behind the ball', txt: 'Step 1: take two small steps to get your body in line with the ball. Step 2: bend your knees to get down. Then if the ball takes a bad bounce, your body is behind it as a second stop.', dur: 0.6, hold: 2.8, A: { pose: 'pickUp', z: 4.0 }, marks: [lab('Body behind the ball', 0.9, 1.3, 4.0, 0.34)] },
      { cap: 'Scoop with both hands', txt: 'Bend your knees and hips (not just your back), hands together with the little fingers touching, and gather the ball in front of your left foot. Head down and still.', dur: 0.5, hold: 3.0, A: { pose: 'pickUp', z: 4.0 }, ball: { from: [0, 0.05, 4.2], to: 'A.hand', apex: 0, len: 0.4, trail: false } },
      { cap: 'Up and ready to throw', txt: 'Push up through your legs in one smooth move, with the ball in your throwing hand. Take a step with the right foot, turn side-on, and look at where the throw is going.', dur: 0.7, hold: 2.8, A: { pose: 'pickUpRise', z: 4.0 }, ball: { hide: true } },
      { cap: 'Safe version: the long barrier', txt: 'When the ball is rolling quickly and there is no time, go down with your right knee behind the left foot, so your body makes a wall. Use it when the coach has taught it, and not on a hard surface.', dur: 0.8, hold: 3.2, A: { pose: 'longBarrier', z: 4.0 }, marks: [lab('Long barrier', 0.8, 1.0, 4.0, 0.34)] },
    ],
  },

  // ------------------------------------------------------------------ CATCHING
  {
    id: 'catching', title: 'Catching', cam: { at: [0, 0.9, 3.5], d: 9.5, az: 78, el: 10 },
    blurb: 'Get your feet to the ball first, then high catches fingers up, low catches fingers down, soft hands. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: pick('A', 'P'), init: { A: at(0, 6, 'fieldReady', 0), P: at(0, 1, 'feedUnder', 180) },
    steps: [
      { cap: 'Eyes on the ball, bent knees', txt: 'Always watch the ball all the way into your hands. Stay on your toes with your knees bent, hands out in front.', dur: 0.8, hold: 2.4, A: { pose: 'fieldReady' }, P: { pose: 'feedUnder' } },
      { cap: 'High catch: fingers up', txt: 'For a ball above your chest, make a cup with both hands, thumbs together and fingers pointing up. Rise onto your toes, reach for the ball and watch it in.', dur: 0.7, hold: 1.8, A: { pose: 'catchHigh' }, ball: { from: 'P.hand', to: 'A.hand', apex: 3.0, len: 1.6, trail: TR } },
      { cap: 'Give with the ball', txt: 'As the ball lands in your hands, let your hands give back and bend your knees a little, bringing your hands in towards your body. This is "soft hands".', dur: 0.6, hold: 2.6, A: { pose: 'catchSoft' }, ball: { hide: true } },
      { cap: 'Jump for a high one', txt: 'If it is going over your head, bend your knees and jump off both feet with your arms up. Catch it at the top. Land on both feet, toes first, and let your knees bend: no thump.', foot: { f: 'B', say: 'soft landing, toes first' }, hold: 2.0, P: { pose: 'feedUnder' }, cam: { at: [0, 1.0, 5.2], d: 6, az: 78, el: 6 },
        A: { pose: 'catchSoft', jump: { h: 0.16, air: 'catchHigh', hit: 'catchHigh', hitAt: 0.5, pose: 'catchLand', loadTime: 0.7 } }, ball: { from: 'P.hand', to: 'A.hand', arrive: 'hit', t: 0, apex: 1.3, trail: TR } },
      { cap: 'Low catch: fingers down', txt: 'For a ball below your waist, bend your knees, point your fingers down, and make a cup with the little fingers touching. Watch it in with your head over it.', dur: 0.7, hold: 1.6, A: { pose: 'catchLow' }, ball: { from: [0, 0.2, 2], to: 'A.hand', apex: 0.8, len: 1.2, trail: TR } },
      { cap: 'Ball to the side: Step 1', txt: 'For a ball that goes to your right, move your feet first so your body is behind it. Which foot first: the RIGHT foot. Step 1: step out sideways with the RIGHT foot, toes still pointing forward.', foot: { f: 'R', n: 1, say: 'steps out to the side' }, dur: 0.8, hold: 2.4, A: { pose: 'sideWide', x: 0.3, z: 6 }, cam: fcam(70, 40, 3.6), ball: { hide: true },
        marks: [fpm(1, true, 0.3, 6, 0, 0.34, 0), fpm(2, false, 0.3, 6, 0, -0.1, 0)] },
      { cap: 'Ball to the side: Step 2', txt: 'Step 2: bring the LEFT foot across to meet it, feet apart again, knees bent. Never cross your feet. Now your body is behind the ball, ready to catch.', foot: { f: 'L', n: 2, say: 'comes across to meet it' }, dur: 0.8, hold: 2.6, A: { pose: 'sideClose', x: 0.6, z: 6 }, cam: fcam(70, 40, 3.6),
        marks: [fpm(1, true, 0.3, 6, 0, 0.34, 0), fpm(2, false, 0.6, 6, 0, -0.3, 0)] },
      { cap: 'Catch it to the side', txt: 'If you cannot get your body behind it, reach with both hands. The feet move first, then the hands catch.', dur: 0.7, hold: 2.8, A: { pose: 'catchReach', x: 0.6, z: 6 }, ball: { from: [1.4, 1.0, 5], to: 'A.hand', apex: 0.5, len: 1.0, trail: TR }, cam: { at: [0, 0.9, 3.5], d: 9.5, az: 78, el: 10 } },
      { cap: 'Never catch with fingers pointing at the ball', txt: 'With a hard ball, wrong finger positions cause injuries. Use soft balls for learning, and keep the fingers pointing up or down, never straight at the ball.', dur: 0.8, hold: 3.2, A: { pose: 'catchSoft' }, ball: { hide: true }, marks: [lab('Soft ball for learning', 0.9, 1.8, 6, 0.36)] },
    ],
  },

  // ------------------------------------------------------------------ THROWING
  {
    id: 'throwing', title: 'Throwing', cam: { at: [0, 0.9, 1.5], d: 9, az: 70, el: 10 },
    blurb: 'Turn side-on, point, step towards the target, turn the hips and throw, then finish with the back leg. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: pick('A', 'K'), init: { A: at(0, 4, 'fieldReady', 0), K: at(0, -2, 'keeperTake', 180) },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0, 1.0, 3.7], d: 4.8, az: 80, el: 7 }, trace: 'rHand', pathFrom: 2, pathTo: 4, steps: [
      { of: 'init', dur: 0.5, hold: 0.3, say: 'Ready' },
      { of: 0, dur: 0.5, hold: 0.2, say: 'Side-on and point' },
      { of: 1, dur: 0.35, hold: 0, say: 'Stride' },
      { of: 2, dur: 0.2, hold: 0.05, say: 'Hips, chest, throw' },
      { of: 3, dur: 0.4, hold: 1.0, say: 'Back leg swings through', ball: undefined },
    ] },
    steps: [
      { cap: 'Step 1: turn side-on and point', txt: 'Step 1: turn your feet and body side-on, with your back foot across the line to the target (the RIGHT foot). Point your front (left) hand at the target. The ball hand goes back, with the arm straight. Bend your knees a little.', foot: { f: 'R', n: 1, say: 'back foot, turned' }, dur: 0.8, hold: 2.8, A: { pose: 'throwSet' }, cam: fcam(60, 36, 3.8),
        marks: [fpm(1, true, 0, 4, 0, 0.22, 0.05), fpm(2, false, 0, 4, 0, -0.2, -0.2), lab('Point at the target', -1.0, 1.9, 4, 0.3)] },
      { cap: 'Step 2: stride towards the target', txt: 'Which foot first: the front (LEFT) foot. Step 2: take a stride towards the target with the front foot, landing on the heel, toes pointing at the target. Your back foot stays on the ground.', foot: { f: 'L', n: 2, say: 'strides to the target', heel: true }, dur: 0.8, hold: 2.6, A: { pose: 'throwStride' }, cam: fcam(60, 36, 3.8),
        marks: [fpm(1, true, 0, 4, 0, 0.24, 0.08), fpm(2, false, 0, 4, 0, -0.1, -0.5)] },
      { cap: 'Step 3: turn the hips and chest, throw', txt: 'Step 3: turn your hips and chest to face the target, and bend the front knee a little. The throwing arm comes up with the elbow high. Throw over your shoulder with a fast arm. Aim at the keeper\'s gloves or the stumps. Flat and fast.', dur: 0.3, hold: 2.4, A: { pose: 'throwRelease' }, ball: { from: 'A.hand', to: [0, 1.0, -1.7], apex: 0.4, len: 0.9, trail: TR }, K: { pose: 'keeperTake' } },
      { cap: 'Step 4: swing the back leg through', txt: 'Step 4: let the RIGHT (back) foot swing forward and step through, as your arm finishes down across the body. Do not stop mid-throw. This protects the shoulder.', foot: { f: 'R', n: 4, say: 'swings through, lands' }, dur: 0.8, hold: 2.8, A: { pose: 'throwFollow' }, ball: { hide: true }, cam: fcam(60, 36, 3.8) },
      { cap: 'Warm up first', txt: 'Always warm up the shoulder before throwing, and build up throws slowly. Do not throw hard if your child is tired or the arm hurts.', dur: 0.8, hold: 3.0, A: { pose: 'armsSide' }, cam: { at: [0, 0.9, 1.5], d: 9, az: 70, el: 10 }, marks: [lab('Warm up the shoulder', 0.9, 1.8, 4, 0.36)] },
    ],
  },

  // ------------------------------------------------------------------ BACKING UP
  {
    id: 'backup', title: 'Backing up', cam: { at: [0, 0.5, 11], d: 26, az: 100, el: 40 },
    blurb: 'When a throw comes in to the stumps, a second fielder runs and stops behind them to stop overthrows.',
    actors: pick('A', 'A2', 'K'), init: { A: at(-8, 3, 'fieldReady', 90), A2: at(0.6, 14, 'fieldReady', 0), K: at(0, 12, 'keeperTake', 0) },
    steps: [
      { cap: 'The ball is hit to a fielder', txt: 'The fielder picks it up and throws to the stumps. The throw will go over the keeper\'s head if it is missed.', dur: 0.8, hold: 2.4, A: { pose: 'pickUpRise' }, marks: [lab('Thrower', -8, 1.9, 3, 0.36)] },
      { cap: 'Move behind the stumps', txt: 'Step 1: the moment the ball is thrown, turn and run. Step 2: take quick steps (numbers on the ground) to stand behind the stumps, in line with the throw, about 8 to 10 metres back. This is backing up.', dur: 1.2, hold: 2.4, A2: { pose: 'backUp', x: 0.5, z: 17, face: 0 }, marks: [lab('Backing up', 0.5, 2.0, 17, 0.4), { t: 'arrow', pts: [[-8, 3.5], [0, 9.6]], c: C.blue, y: 0.05, w: 0.08 }] },
      { cap: 'Stop and get low', txt: 'Step 3: slow down on your last two steps. Step 4: bend your knees and put your hands out, ready, like the fielding ready position. Never stand tall and flat-footed.', dur: 0.6, hold: 2.4, A2: { pose: 'kneesBent', x: 0.5, z: 17, face: 0 }, cam: { at: [0.5, 0.6, 17], d: 3.8, az: 70, el: 36 }, marks: [fpm(1, true, 0.5, 17, 0, 0.14, 0), fpm(2, false, 0.5, 17, 0, -0.14, 0)] },
      { cap: 'Throw to the stumps', txt: 'The fielder throws hard and low at the top of the stumps. The keeper takes it, or lets it pass.', dur: 0.4, hold: 2.0, A: { pose: 'throwRelease' }, ball: { from: 'A.hand', to: [0, 1.0, 12.8], apex: 0.8, len: 1.6, trail: TR }, cam: { at: [0, 0.5, 11], d: 26, az: 100, el: 40 } },
      { cap: 'Stop the overthrow', txt: 'If it goes past the keeper, the back-up fielder is waiting to stop it, so the batters cannot take extra runs.', dur: 0.6, hold: 2.6, K: { pose: 'catchReach', x: 1.2 }, ball: { from: [0, 1.0, 12.8], to: 'A2.hand', apex: 0.2, len: 0.8, trail: TR }, A2: { pose: 'catchLow', x: 0.5, z: 17 } },
    ],
  },

  // ------------------------------------------------------------------ WICKETKEEPING
  {
    id: 'keeper', title: 'Wicketkeeping basics', cam: { at: [0, 0.6, 12.2], d: 7, az: 165, el: 10 },
    blurb: 'Crouch low, rise with the ball, give with it, move your feet sideways, and whip the bails off. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: pick('K', 'AH', 'B'), init: { K: at(0, 11.6, 'keeperStance', 0), AH: bt('batStance'), B: bw('bowlFollow', -8.6) },
    steps: [
      { cap: 'Step 1: feet apart', txt: 'Step 1: stand behind the stumps with your feet about shoulder-width apart, toes pointing forward. Watch the ball from the bowler\'s hand.', dur: 0.7, hold: 2.2, K: { pose: 'kneesBent' }, cam: fcam(70, 36, 3.8), marks: [fpm(1, true, 0, 11.6, 0, 0.14, 0), fpm(2, false, 0, 11.6, 0, -0.14, 0)] },
      { cap: 'Step 2: sink down and bend your knees', txt: 'Step 2: bend your knees deeply and sink down into a crouch, with your bottom close to your heels. Gloves between the knees. Use gloves and, for a hard ball, a helmet when you stand up to the stumps.', dur: 0.8, hold: 3.0, K: { pose: 'keeperStance' }, cam: { at: [0, 0.6, 12.2], d: 7, az: 165, el: 10 }, marks: [lab('Low and still', 0.9, 1.2, 11.6, 0.36)] },
      { cap: 'Rise with the ball', txt: 'As the ball bounces, push up through your legs and rise a little with it, so the gloves meet it at a comfortable height. Keep your head still and your feet where they are.', dur: 0.8, hold: 1.2, K: { pose: 'keeperTake' }, ball: { from: REL, via: [[0, 0.04, 6.4]], to: 'K.hand', apex: [0.4, 0.15], len: 1.9, trail: TR }, AH: { pose: 'batStance' } },
      { cap: 'Soft hands, give with the ball', txt: 'Take it in front of your body, and let the gloves give back a little as your knees bend again. Fingers point down for balls below the waist.', dur: 0.5, hold: 3.0, K: { pose: 'keeperTake' }, ball: { hide: true } },
      { cap: 'Move sideways: Step 1', txt: 'For a ball down the leg side (here on your left), move your feet, do not just reach. Step 1: push off and step sideways with the LEFT foot, the one nearest the ball, staying low.', foot: { f: 'L', n: 1, say: 'out to the side' }, dur: 0.8, hold: 2.4, K: { pose: 'sideWideL', x: -0.3, z: 11.6 }, cam: fcam(70, 36, 3.8), marks: [fpm(1, false, -0.3, 11.6, 0, -0.34, 0), fpm(2, true, -0.3, 11.6, 0, 0.1, 0)] },
      { cap: 'Move sideways: Step 2', txt: 'Step 2: bring the RIGHT foot after it. Feet apart again, knees still bent. Never cross your feet. Now take the ball with your head over it.', foot: { f: 'R', n: 2, say: 'comes after it' }, dur: 0.8, hold: 2.6, K: { pose: 'sideClose', x: -0.6, z: 11.6 }, cam: fcam(70, 36, 3.8), marks: [fpm(1, false, -0.6, 11.6, 0, -0.3, 0), fpm(2, true, -0.6, 11.6, 0, 0.12, 0)] },
      { cap: 'Stumping: gather and whip', txt: 'If the batter steps out and misses, take the ball and whip the bails off with the ball in your glove, one smooth movement. The batter must be out of the crease.', dur: 0.7, hold: 3.0, K: { pose: 'keeperStump', x: 0, z: 11.6 }, footprints: false, cam: { at: [0, 0.6, 12.2], d: 7, az: 165, el: 10 }, marks: [lab('Whip the bails off', 0.9, 1.1, 11.6, 0.36)] },
    ],
  },

  // ------------------------------------------------------------------ FIELD PLACEMENTS
  {
    id: 'fields', title: 'Field placements', cam: PLAN,
    blurb: 'Where fielders stand on a simple 6-a-side field, and a captain\'s first ideas.',
    actors: pick('AH', 'B', 'K'), init: { AH: bt('batStance'), B: bw('runBallA', -9.6), K: at(0, 12.2, 'keeperStance', 0) },
    steps: [
      { cap: 'A simple 6-a-side field', txt: 'With six players, one bowls, one keeps wicket, and four field. Put them in different places so there are no big gaps.', dur: 0.8, hold: 3.2,
        marks: [{ t: 'disc', x: fp(30, 12)[0], z: fp(30, 12)[1], r: 1.0, c: C.blue, label: 'Cover', ly: 2.0, ls: 1.2 }, { t: 'disc', x: fp(-30, 12)[0], z: fp(-30, 12)[1], r: 1.0, c: C.gold, label: 'Mid-wicket', ly: 2.0, ls: 1.2 }, { t: 'disc', x: fp(60, 18)[0], z: fp(60, 18)[1], r: 1.0, c: C.blue, label: 'Point (near)', ly: 2.0, ls: 1.2 }, { t: 'disc', x: fp(-80, 18)[0], z: fp(-80, 18)[1], r: 1.0, c: C.gold, label: 'Square leg', ly: 2.0, ls: 1.2 }] },
      { cap: 'Close fielders: stop singles, catch edges', txt: 'Fielders close to the bat can catch a mistake or stop a quick run. A slip stands next to the keeper on the off side. Safer with a soft ball and a helmet for close fielders.', dur: 1.0, hold: 3.2,
        marks: [{ t: 'disc', x: fp(165, 5)[0], z: fp(165, 5)[1], r: 0.9, c: C.out, label: 'Slip', ly: 2.0, ls: 1.2 }, { t: 'disc', x: fp(80, 8)[0], z: fp(80, 8)[1], r: 0.9, c: C.out, label: 'Gully/point (close)', ly: 2.0, ls: 1.1 }] },
      { cap: 'Deep fielders: stop fours', txt: 'Fielders near the boundary stop boundaries. When the batter is hitting the ball hard, send someone deep to cut off the four.', dur: 1.0, hold: 3.2, cam: { at: [0, 0, 3], d: 66, az: 0, el: 78 },
        marks: [{ t: 'disc', x: fp(30, 28)[0], z: fp(30, 28)[1], r: 1.6, c: C.purple, label: 'Long-off', ly: 2, ls: 1.6 }, { t: 'disc', x: fp(-30, 28)[0], z: fp(-30, 28)[1], r: 1.6, c: C.purple, label: 'Long-on', ly: 2, ls: 1.6 }, { t: 'disc', x: fp(140, 28)[0], z: fp(140, 28)[1], r: 1.6, c: C.purple, label: 'Third man', ly: 2, ls: 1.6 }, { t: 'disc', x: fp(-135, 28)[0], z: fp(-135, 28)[1], r: 1.6, c: C.purple, label: 'Fine leg', ly: 2, ls: 1.6 }] },
      { cap: 'Captain: fill the gaps', txt: 'A captain looks at where the batter hits the ball, then moves fielders to those places. Talk to the bowler about the plan.', dur: 1.0, hold: 3.2, cam: PLAN,
        marks: [{ t: 'arrow', pts: [[-0.4, 8.6], [9, 0]], c: C.blue, w: 0.1, label: 'Batter likes this side', ly: 0.8 }, { t: 'disc', x: 9, z: 0, r: 1.0, c: C.good, label: 'Move a fielder here', ly: 2.0, ls: 1.2 }] },
      { cap: 'Rotate and share the jobs', txt: 'In kids\' cricket, rotate who bowls, keeps and fields, so everyone learns every job. The captain also changes the bowler and thanks everyone.', dur: 1.0, hold: 3.2,
        marks: [lab('Everyone bowls, bats, keeps and fields', 0, 3, -8, 1.8)] },
    ],
  },

  // ------------------------------------------------------------------ OVERS, RUNS AND EXTRAS
  {
    id: 'overs', title: 'Overs, runs and extras', cam: { at: [0, 0.5, 0], d: 26, az: 100, el: 24 },
    blurb: 'Six balls make an over. Score 1, 2, 4 or 6 runs. Wides and no-balls give extra runs.',
    actors: pick('AH', 'B', 'U'), init: { AH: bt('batStance'), B: bw('bowlFollow', -8.6), U: at(-1.6, -10.4, 'umpStand', 0) },
    steps: [
      { cap: 'An over is six balls', txt: 'The bowler delivers six legal balls. Then a different bowler bowls from the other end, and the fielders change sides.', dur: 0.8, hold: 3.0, marks: [lab('6 balls = 1 over', 0, 3, -2, 0.7)] },
      { cap: 'Run 1 or 2', txt: 'Hit the ball and run to the other end. Each end you reach is one run. Run there and back for 2.', dur: 0.8, hold: 3.0, ball: { from: REL, to: [-7, 0.05, 5], apex: 0.2, len: 1.0, trail: TR }, marks: [{ t: 'arrow', pts: [[1, 8.8], [1, -8.8]], c: C.good, y: 0.05, w: 0.1, label: '1 run', ly: 0.6 }] },
      { cap: 'Four: along the ground', txt: 'If the ball rolls or bounces over the boundary after touching the ground, the batting side scores 4 runs without running.', dur: 0.8, hold: 3.0, cam: { at: [0, 0.5, 0], d: 70, az: 90, el: 35 }, ball: { from: 'AH.bat', to: [-34, 0.05, 6], apex: 0.4, len: 1.6, trail: TR }, marks: [lab('FOUR', -33, 2, 6, 1.0)] },
      { cap: 'Six: over the rope', txt: 'If the ball goes over the boundary without touching the ground first, it is 6 runs. Hit the ball in the air only if the pitch and boundary are safe.', dur: 0.8, hold: 3.0, ball: { from: 'AH.bat', to: [-40, 0.05, 10], apex: 14, len: 2.0, trail: TR }, marks: [lab('SIX', -36, 4, 8, 1.0)] },
      { cap: 'Wide ball: one extra run', txt: 'If the bowler bowls it too wide for the batter to hit, it is a wide. The batting side gets 1 extra run and the ball is bowled again.', dur: 0.8, hold: 3.0, cam: { at: [0, 0.5, 6], d: 20, az: 150, el: 20 }, ball: { from: REL, via: [[2.6, 0.04, 6]], to: [2.8, 0.7, 11], apex: [0.5, 0.2], len: 1.8, trail: TR }, marks: [lab('WIDE: +1', 2.5, 1.6, 8, 0.6)] },
      { cap: 'No-ball: one extra, and a free hit', txt: 'A no-ball is an unfair delivery, for example the bowler\'s front foot is over the popping crease, or the ball is too high at the batter\'s waist. It gives 1 extra run and the ball is bowled again.', dur: 0.8, hold: 3.2, cam: { at: [0, 0.5, -9], d: 8, az: 60, el: 16 }, marks: [lab('NO-BALL: +1', 0, 1.6, -8.84, 0.6), lab('Front foot over the line', 0.6, 0.4, -8.84, 0.34)] },
      { cap: 'Byes and leg byes', txt: 'If the ball misses the bat and the batter and the batters run, they are byes. If it hits the batter\'s body (not the bat or gloves) and they run, they are leg byes. Both count as runs for the team.', dur: 0.8, hold: 3.2, marks: [lab('Bye / leg bye: runs added', 0, 3, 6, 0.6)] },
    ],
  },

  // ------------------------------------------------------------------ WAYS OF GETTING OUT
  {
    id: 'outs', title: 'Ways of getting out', cam: { at: [0, 0.5, 4], d: 30, az: 100, el: 30 },
    blurb: 'Bowled, caught, LBW (simplified), run out, stumped and hit wicket.',
    actors: pick('AH', 'B', 'K', 'F1'), init: { AH: bt('batStance'), B: bw('bowlFollow', -8.6), K: at(0, 12, 'keeperTake', 0), F1: at(7, 4, 'fieldReady', -90) },
    steps: [
      { cap: 'Bowled', txt: 'The ball hits the stumps and the bails fall. The batter is out, even if the ball touched the bat first.', dur: 0.8, hold: 3.0, cam: { at: [0, 0.8, 9], d: 9, az: 150, el: 16 }, ball: { from: REL, via: [[0, 0.04, 7]], to: [0, 0.4, 10.1], apex: [0.5, 0.12], len: 1.6, trail: TR }, marks: [lab('BOWLED', 0, 2, 10.06, 0.55)] },
      { cap: 'Caught', txt: 'A fielder catches the ball after the batter hits it and before it touches the ground. The batter is out.', dur: 0.8, hold: 3.0, cam: { at: [3, 0.8, 6], d: 16, az: 130, el: 20 }, AH: { via: [{ at: 0.35, pose: 'driveThru' }], pose: 'driveFollow', x: -0.45 }, F1: { pose: 'catchHigh', x: 7, z: 4 }, ball: { from: 'AH.bat', to: 'F1.hand', apex: 4, len: 1.6, trail: TR }, marks: [lab('CAUGHT', 7, 2.6, 4, 0.55)] },
      { cap: 'LBW (leg before wicket), simplified', txt: 'If the ball would have hit the stumps but hits the batter\'s leg or pad first, the batter can be out. The batter cannot just use the pads to protect the stumps. The umpire decides.', dur: 0.8, hold: 3.4, cam: { at: [0, 0.6, 9.4], d: 8, az: 215, el: 12 }, AH: { via: [{ at: 0.5, pose: 'driveDown' }], pose: 'defHit', x: -0.1 }, ball: { from: REL, via: [[0, 0.04, 7.8]], to: [0, 0.3, 9.0], apex: [0.5, 0.12], len: 1.6, trail: TR }, marks: [{ t: 'arrow', pts: [[0, 9.0], [0, 10.06]], c: C.out, w: 0.1, y: 0.35, label: 'would hit the stumps', ly: 0.5 }, lab('LBW', 0, 2, 9.6, 0.55)] },
      { cap: 'Run out', txt: 'While the batters are running, a fielder throws the ball and the bails are knocked off before the batter reaches the crease with the bat or body. That batter is out.', dur: 0.8, hold: 3.2, cam: { at: [0, 0.5, 8], d: 12, az: 130, el: 18 }, AH: { pose: 'runBatA', x: 0.8, z: 4, face: 0 }, ball: { from: [5, 0.8, 4], to: [0, 0.4, 10.06], apex: 0.8, len: 1.0, trail: TR }, marks: [lab('RUN OUT', 0, 2, 10.06, 0.55)] },
      { cap: 'Stumped', txt: 'The batter steps out of the crease to play, misses the ball, and the wicketkeeper takes the ball and knocks the bails off before the batter gets back.', dur: 0.8, hold: 3.2, cam: { at: [0, 0.8, 10.5], d: 8, az: 165, el: 12 }, AH: { via: [{ at: 0.5, pose: 'driveDown' }], pose: 'driveHit', x: -0.45, z: 8.3 }, K: { pose: 'keeperStump', z: 11.4 }, ball: { from: REL, to: 'K.hand', apex: 0.5, len: 1.4, trail: TR }, marks: [lab('STUMPED', 0, 2.2, 10.06, 0.55)] },
      { cap: 'Hit wicket', txt: 'The batter knocks the stumps over with the bat or body while playing a shot. The batter is out.', dur: 0.8, hold: 3.2, cam: { at: [0, 0.8, 9.8], d: 6, az: 200, el: 12 }, AH: { pose: 'backSet', x: -0.1, z: 9.9 }, marks: [lab('HIT WICKET', 0, 2.0, 10.06, 0.5)] },
    ],
  },

  // ------------------------------------------------------------------ UMPIRE SIGNALS
  {
    id: 'umpire', title: 'Umpire signals', cam: { at: 'U', d: 3.8, az: 195, el: 8 },
    blurb: 'Out, four, six, wide, no-ball, bye, leg bye and dead ball.',
    actors: pick('U'), init: { U: at(0, 6, 'umpStand', 0) },
    steps: [
      { cap: 'Out', txt: 'One arm raised, finger up. The batter is out.', dur: 0.8, hold: 2.6, U: { pose: 'umpOut' }, marks: [lab('OUT', 0, 2.5, 6, 0.6)] },
      { cap: 'Four', txt: 'Wave one arm across the chest, side to side. The ball has gone over the boundary along the ground.', dur: 0.6, hold: 0.6, U: { pose: 'umpFour' }, marks: [lab('FOUR', 0, 2.5, 6, 0.6)] },
      { cap: 'Four (wave back)', txt: 'The arm swings back and forth.', dur: 0.6, hold: 1.6, U: { pose: 'umpFourB' }, marks: [lab('FOUR', 0, 2.5, 6, 0.6)] },
      { cap: 'Six', txt: 'Both arms raised above the head. The ball has gone over the boundary without bouncing.', dur: 0.8, hold: 2.4, U: { pose: 'umpSix' }, marks: [lab('SIX', 0, 2.5, 6, 0.6)] },
      { cap: 'Wide', txt: 'Both arms stretched out sideways. A wide ball: one extra run to the batting side.', dur: 0.8, hold: 2.4, U: { pose: 'umpWide' }, marks: [lab('WIDE', 0, 2.5, 6, 0.6)] },
      { cap: 'No-ball', txt: 'One arm stretched out sideways. An unfair delivery: one extra run and the ball is bowled again.', dur: 0.8, hold: 2.4, U: { pose: 'umpNoBall' }, marks: [lab('NO-BALL', 0, 2.5, 6, 0.6)] },
      { cap: 'Bye', txt: 'One arm raised with an open hand. The ball missed the bat and the batters ran.', dur: 0.8, hold: 2.4, U: { pose: 'umpBye' }, marks: [lab('BYE', 0, 2.5, 6, 0.6)] },
      { cap: 'Leg bye', txt: 'Tap the raised knee with the hand. The ball hit the batter\'s body, not the bat, and the batters ran.', dur: 0.8, hold: 2.4, U: { pose: 'umpLegBye' }, marks: [lab('LEG BYE', 0, 2.5, 6, 0.6)] },
      { cap: 'Dead ball', txt: 'Cross the wrists below the waist, then cross them again. The ball is no longer in play.', dur: 0.8, hold: 2.6, U: { pose: 'umpDead' }, marks: [lab('DEAD BALL', 0, 2.5, 6, 0.6)] },
    ],
  },

  // ------------------------------------------------------------------ WARM-UP
  {
    id: 'warmup', feetColours: true, title: 'Warm-up moves', cam: { at: 'A', d: 5.2, az: 160, el: 9 },
    blurb: 'Each move at real speed, then slowly, then together with a counter: clear leg and foot moves to get ready for cricket.',
    actors: pick('A'), init: { A: at(0, 6, 'relaxed', 0) },
    // `move` names a repeating move in moves.js. Tap "Keep repeating" on the picture to stay on one move.
    steps: [
      { cap: 'High knees', txt: 'Jog on the spot and bring your knees up to your hip, one after the other. 20 seconds. Land softly on the balls of your feet.', move: 'highKnees' },
      { cap: 'Jumping jacks', txt: 'Jump the feet out and arms up, then jump the feet back together and arms down. 15 jumps. Land with soft, bent knees.', move: 'jacks' },
      { cap: 'Arm circles', txt: 'Big slow circles with both arms, forward then backward. This warms the shoulders for throwing and bowling.', move: 'armCircles' },
      { cap: 'Squat: sit down, stand up', txt: 'Feet shoulder-width apart. Bend your knees and sit your bottom back, as if sitting on a chair. Push through your heels to stand. 10 slow squats.', move: 'squats' },
      { cap: 'Side shuffle: step, together, step', txt: 'Stay low with bent knees. Going right: RIGHT foot steps out, LEFT foot closes up. Going left: LEFT foot steps out, RIGHT foot closes up. Never cross your feet. 5 shuffles each way.', move: 'sideShuffle' },
      { cap: 'Balance on one leg', txt: 'Stand tall, lift one knee a little and hold for 10 seconds. Arms out wide to help you balance. Then swap legs. This is the balance you need in batting and bowling.', move: 'oneLeg' },
      { cap: 'Calf raises', txt: 'Stand tall with feet hip-width apart. Step 1: rise up high on your toes. Step 2: lower your heels slowly. 12 times. Strong calves help you sprint and bowl.', move: 'calfRaises' },
      { cap: 'Lunges', txt: 'Step 1: a big stride forward. Step 2: bend both knees, back knee towards the floor, front knee over the foot. Step 3: push back up. 5 on each leg.', move: 'lunges' },
      { cap: 'Hip and trunk twist', txt: 'Arms out and gently twist the chest left and right. Feet stay still, knees soft. Do it slowly.', move: 'twists' },
      { cap: 'After play: front of the thigh', txt: 'After a session, hold each stretch for 20 seconds. Breathe out slowly.', move: 'quad' },
      { cap: 'After play: back of the thigh', txt: 'One heel in front, leg straight, toes up. Bow forward with a long back. 20 seconds each leg.', move: 'hamstring' },
      { cap: 'After play: shoulder', txt: 'One arm straight across your chest, hug it in with the other. 20 seconds each side.', move: 'shoulder' },
    ],
  },

  // ------------------------------------------------------------------ SMALL-SPACE SET-UP (SOCIETY LANE)
  {
    id: 'lane', title: 'Small-space set-up', ball: 'tennis', cam: { at: [14, 0.6, 5], d: 20, az: 50, el: 32 },
    blurb: 'A lane, a driveway or a society court. A wall wicket, cones and a tennis ball.',
    actors: pick('A', 'B', 'P'), init: { A: at(14, 10.4, 'batStance', -90), B: at(14, 1.5, 'bowlFollow', 180), P: at(15.8, 8, 'umpStand', 0) },
    steps: [
      { cap: 'A lane is enough', txt: 'A flat lane, driveway or courtyard about 10 to 12 metres long and 2 to 3 metres wide is plenty. Check there are no cars, windows or glass nearby.', dur: 0.8, hold: 3.2,
        marks: [...LANE, lab('Lane 10-12 m', 14, 0.8, 6, 0.5), lab('Wall', 14, 2.2, 12.2, 0.4)] },
      { cap: 'Stumps on the wall', txt: 'Draw three stumps on a wall with chalk, or use a rubbish bin or a real set of stumps. A wall wicket does not fall over.', dur: 0.8, hold: 3.0, cam: { at: [14, 0.6, 11], d: 6, az: 190, el: 14 },
        marks: [...LANE, lab('Wall wicket (chalk it)', 14, 1.4, 11.95, 0.34)] },
      { cap: 'Mark the lines with cones', txt: 'Put a cone at the bowler\'s mark and one where the batter stands. Make a crease with chalk or tape.', dur: 0.8, hold: 3.0, cam: { at: [14, 0.4, 6], d: 14, az: 60, el: 30 },
        marks: [...LANE, { t: 'cone', x: 13, z: 1, c: '#ff8a1f', label: 'Bowler', ls: 0.3 }, { t: 'cone', x: 13, z: 9.5, c: '#ff8a1f', label: 'Batter', ls: 0.3 }, { t: 'cone', x: 15, z: 5, c: '#ff8a1f' }] },
      { cap: 'Use a tennis ball', txt: 'A tennis ball is bouncy and safe in tight spaces. A wall, fence or net behind stops the ball from flying away.', dur: 0.8, hold: 3.0, cam: { at: [14, 0.5, 6], d: 14, az: 70, el: 25 }, ball: { from: [14, 1.8, 2], via: [[14, 0.04, 7]], to: 'A.bat', apex: [0.3, 0.1], len: 1.4, trail: '#ffd23f' }, marks: [...LANE] },
      { cap: 'Who stands where', txt: 'The parent can bowl underarm or stand as umpire. The child bats with a lighter bat. Everyone else stands behind the batter, not in front.', dur: 0.8, hold: 3.2, cam: { at: [14, 0.8, 6], d: 18, az: 90, el: 30 }, marks: [...LANE, lab('Parent (bowler or umpire)', 14, 2.6, 1.5, 0.36), lab('Fielders behind the batter', 11.5, 1.6, 12, 0.34)] },
      { cap: 'Safety checklist', txt: 'Check: no glass, no cars, no traffic, no stairs, no small children close. Agree a stop word ("stop!") and use it.', dur: 0.8, hold: 3.2, marks: [...LANE, lab('Check the space first', 14, 3, 6, 0.5)] },
    ],
  },

  // ------------------------------------------------------------------ PARENT FEEDING
  {
    id: 'feed', title: 'How to feed the ball', ball: 'tennis', cam: { at: [0, 0.8, 7], d: 11, az: 125, el: 12 },
    blurb: 'Underarm feeds and drop feeds so your child can practise a shot again and again.',
    actors: pick('AH', 'P'), init: { AH: bt('batStance', -0.35, 9.6), P: at(1.0, 4.2, 'feedSet', 180) },
    steps: [
      { cap: 'Parent stands to the side of the pitch', txt: 'Stand about 5 to 6 metres from the child, slightly to the side (at an angle), never directly in line with the bat. Hold the ball up in front.', dur: 0.8, hold: 2.8, marks: [lab('Parent here, a little to the side', 1.0, 2.4, 4.2, 0.4)] },
      { cap: 'Drop feed', txt: 'For a forward defence or drive: hold the ball out, drop it so it bounces once on the pitch, and let the child hit it at the top of the bounce. Easy and repeatable.', dur: 0.8, hold: 2.4, P: { pose: 'feedSet' }, ball: { from: 'P.hand', to: [0.2, 0.04, 6.3], apex: 0.0, len: 0.5, trail: false } },
      { cap: 'Underarm throw', txt: 'Swing the arm underarm and bounce the ball at a good length for the shot you are practising. Aim at the same spot every time. Slow and soft.', dur: 0.8, hold: 2.4, P: { pose: 'feedUnder' }, ball: { from: 'P.hand', via: [[0, 0.04, 7.4]], to: [0, 0.4, 8.8], apex: [0.3, 0.2], len: 1.2, trail: TR } },
      { cap: 'Child plays the shot', txt: 'Call the shot before you feed ("defence!" or "drive!"). Praise the good habits: head still, watch the ball.', dur: 0.6, hold: 2.8, AH: { via: [{ at: 0.5, pose: 'driveDown' }], pose: 'defHit', x: -0.4 }, ball: { from: [0, 0.4, 8.8], to: 'AH.bat', apex: 0.03, len: 0.5, trail: TR } },
      { cap: 'Feed, then reset', txt: 'Do 6 balls, then swap roles. A bucket of balls speeds things up. Do not throw hard, and stop if the child is scared. Use a helmet for hard balls.', dur: 0.8, hold: 3.0, AH: { pose: 'batStance', x: -0.35 }, P: { pose: 'feedSet' }, ball: { hide: true }, marks: [lab('6 balls, then swap', 1.0, 2.4, 4.2, 0.4)] },
    ],
  },
];

export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
