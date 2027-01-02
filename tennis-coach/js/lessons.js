// 3D lessons. Each lesson is a short animation made of steps. Court coordinates (metres):
// x across (the near player's right is +x), z along the court, net at z = 0, near side z > 0, far side z < 0.
// A = you (the child, right-handed, orange), A2 = partner, B / B2 = opponents (blue / purple), P = parent.
// Ball flights (key `ball` on a step): from / to are [x, y, z] or 'A.racket' | 'A.hand' | 'A.lhand' (that body part at that moment).
//   bounce: [x, z] makes the ball hit the floor there and rise again.  until: n = arrive exactly when step (this + n) has finished moving,
//   so a ball can reach the racket at the contact pose.  apex = arc height above the straight line (metres).
// lesson.mini = 'red' | 'orange' draws the kids' court on the floor; lesson.ballColor = red / orange / green / yellow ball.

const kid = (label, shirt, extra = {}) => ({ label, shirt, shorts: '#243b53', hair: '#2b1d14', ...extra });
const ACT = {
  A: kid('You', '#f08a24', { band: '#ffffff' }),
  A2: kid('Partner', '#1fa6a0', { hair: '#3a2416', ponytail: true, skin: '#c98d5f', labelBg: 'rgba(31,166,160,.9)' }),
  B: kid('Opponent', '#3b6fd6', { skin: '#efc29b', hair: '#1c1c1c', racket: '#c8402b', labelBg: 'rgba(59,111,214,.9)' }),
  B2: kid('Opponent', '#8e5bd6', { skin: '#b9774e', hair: '#111', ponytail: true, racket: '#7b45c4', labelBg: 'rgba(142,91,214,.9)' }),
  P: { label: 'Parent', shirt: '#2f6f4f', shorts: '#3b3b3b', hair: '#3a2a1c', scale: 1.2, skin: '#d99d6d', racket: '#2f6f4f', labelBg: 'rgba(47,111,79,.9)' },
};
const pick = (...ids) => Object.fromEntries(ids.map((i) => [i, ACT[i]]));
const noR = (o) => ({ ...o, noRacket: true });

const s = (x, z, pose, face = 0) => ({ x, z, pose, face });     // near-side player state
const f = (x, z, pose, face = 180) => ({ x, z, pose, face });   // far-side player state (faces the near side)
const C = { out: '#ff5a36', good: '#1fa64a', blue: '#2b6cb0', gold: '#ffd23f', purple: '#8e5bd6', red: '#ff5a3d', orange: '#ff9f1c', green: '#4cc24c' };
const WIDE = { at: [0, 0, 0.5], d: 42, az: 0, el: 56 };
const NEAR_HALF = { at: [0, 0, 6], d: 22, az: 0, el: 52 };
const SIDE = (d = 5.5) => ({ at: 'A', d, az: 90, el: 8 });
const BACK = (d = 6) => ({ at: 'A', d, az: 12, el: 14 });
const lab = (text, x, y, z, e = {}) => ({ t: 'label', text, x, y, z, s: 0.55, ...e });
// a ball fed to A and met at the contact pose `n` steps later
const feedIn = (from, n, bounce, apex = 1.5) => ({ from, to: 'A.racket', until: n, bounce, apex });
const outTo = (to, bounce, apex = 1.2) => ({ from: 'A.racket', to, bounce, apex });

// the racket held up in front so the hand can be seen; gp says how the palm sits on the handle
const SHOW = (gp, more = {}) => ['ready', { lh: 0, lean: 4, ru: [0.42, -0.84, -0.3], rf: [-0.18, 0.5, -0.85], rr: [-0.1, 1, -0.16], rn: 'show', gp, lu: [-0.3, -0.9, -0.2], lf: [-0.1, -0.5, -0.85], ...more }];
const TWO = SHOW(-45, { lh: 0.1, ru: [0.2, -0.75, -0.6], rf: [-0.25, 0.35, -0.9] });
const H_FH = { title: 'Shake-hands grip', note: 'Palm behind the racket', az: 215, el: 8 }, H_CON = { title: 'Hammer grip', lit: 'edge', note: 'Palm near the top edge', az: 74, el: 18 }, H_TWO = { title: 'Two hands, touching', note: 'Left hand on top', az: 250, el: 10, d: 0.5, at: [0, 0.05, 0], hands: 2 };
const hop = (h = 0.05) => ({ jump: { h, air: 'split', loadTime: 0.16, rise: 0.2 } }); // the split step: a tiny hop, land on both feet
const DOWN = { via: [{ at: 0.5, pose: ['serveToss', { ru: [0.75, -0.65, -0.1], rf: [0.45, -0.88, 0.05], rr: [0.5, -0.85, 0.1], lu: [-0.3, 0.1, -0.95], lf: [-0.1, 0.4, -0.9] }] }] }; // the racket swings down beside the leg
const SERVE_UP = { jump: { h: 0.07, off: 'both', land: 'L', load: 'serveTrophy', air: 'serveDrop', hit: 'serveContact', hitAt: 0.5, loadTime: 0.3, pose: 'serveLand', run: true } };
const SMASH_UP = { jump: { h: 0.1, off: 'both', land: 'both', load: 'smashPrep', air: 'serveDrop', hit: 'smashHit', hitAt: 0.5, loadTime: 0.3 } };
// a numbered footprint planted under an actor's foot in that step's final pose: foot('A', 'R', 1) = blue right foot, number 1
const foot = (of, side, n) => ({ t: 'foot', of, foot: side, n });

export const LESSONS = [
  // ------------------------------------------------------------------ COURT
  {
    id: 'court', title: 'Meet the court', cam: WIDE,
    blurb: 'Baselines, side lines, service boxes and the net. Singles and doubles use different side lines.',
    actors: pick('A', 'B'),
    init: { A: s(0, 12.6, 'ready'), B: f(0, -12.6, 'ready') },
    steps: [
      { cap: 'One court, 23.77 m long', txt: 'A full tennis court is 23.77 metres long, with the net across the middle. Each side is 11.885 m from the net to the baseline.', dur: 0.9, hold: 3,
        marks: [{ t: 'arrow', pts: [[-7.4, 11.885], [-7.4, -11.885]], c: C.blue, label: '23.77 m', ly: 0.8, ls: 0.9 }] },
      { cap: 'Singles: 8.23 m wide', txt: 'In singles, the inner side lines mark the court. It is 8.23 m wide.', dur: 0.7, hold: 3,
        marks: [{ t: 'zone', x0: -4.115, z0: -11.885, x1: 4.115, z1: 11.885, c: C.blue, o: 0.25, label: 'Singles court', ls: 0.9 }] },
      { cap: 'Doubles: the tramlines count', txt: 'In doubles the court is 10.97 m wide. The two side strips (the "tramlines", 1.37 m each) are IN.', dur: 0.7, hold: 3,
        marks: [{ t: 'zone', x0: 4.115, z0: -11.885, x1: 5.485, z1: 11.885, c: C.gold, o: 0.6 }, { t: 'zone', x0: -5.485, z0: -11.885, x1: -4.115, z1: 11.885, c: C.gold, o: 0.6 }, lab('Tramlines: doubles only', 0, 0.9, 0, { s: 0.9 })] },
      { cap: 'The net', txt: 'The net is 1.07 m high at the posts and 0.914 m in the middle, held down by a strap.', dur: 0.9, hold: 3, cam: { at: [0, 0.6, 0], d: 14, az: 70, el: 12 },
        marks: [lab('0.914 m in the middle', 0, 1.7, 0, { s: 0.6 }), lab('1.07 m at the post', 6.4, 1.8, 0, { s: 0.5 })] },
      { cap: 'Service boxes', txt: 'The service line is 6.40 m from the net. The centre service line splits the space into two service boxes on each side.', dur: 0.9, hold: 3.4, cam: WIDE,
        marks: [{ t: 'zone', x0: 0, z0: 0, x1: 4.115, z1: 6.4, c: C.good, o: 0.35 }, { t: 'zone', x0: -4.115, z0: 0, x1: 0, z1: 6.4, c: C.good, o: 0.2 },
          { t: 'zone', x0: -4.115, z0: -6.4, x1: 0, z1: 0, c: C.good, o: 0.35 }, { t: 'zone', x0: 0, z0: -6.4, x1: 4.115, z1: 0, c: C.good, o: 0.2 }, lab('Service boxes: 6.40 m deep', 0, 0.9, 0, { s: 0.9 })] },
      { cap: 'Where the lines are', txt: 'The baseline is the back line. A ball that touches any line is IN. The serve must land in the service box, not behind it.', dur: 0.9, hold: 3,
        marks: [lab('Baseline', 0, 0.6, 11.885, { s: 0.7 }), lab('Service line', 0, 0.6, 6.4, { s: 0.7 }), lab('Centre service line', 0.2, 0.6, 3.2, { s: 0.6 })] },
    ],
  },

  // ------------------------------------------------------------------ BALL STEPS (kids' courts)
  {
    id: 'ballsteps', title: 'Red, orange, green, yellow', cam: { at: [0, 0, 0], d: 30, az: 0, el: 56 },
    blurb: 'Kids learn on smaller courts with slower, lower-bouncing balls. Red, then orange, then green, then the full court.',
    actors: pick('A', 'B'),
    init: { A: s(0, 6.2, 'ready'), B: f(0, -6.2, 'ready') },
    steps: [
      { cap: 'Red: about 11 m long, ages 5 to 8', txt: 'A red court is about 11 m by 5.5 m. The net is about 0.8 m. The soft red ball bounces low and slow. Tape or chalk on a flat area will do.', dur: 0.9, hold: 3.6, cam: { at: [0, 0, 0], d: 26, az: 0, el: 58 },
        ballColor: '#ff6a4a', marks: [{ t: 'mini', k: 'red' }, { t: 'zone', x0: -2.75, z0: -5.5, x1: 2.75, z1: 5.5, c: C.red, o: 0.3, label: 'Red court', ls: 0.9 }],
        ball: { from: [0.3, 1.0, 5.4], to: [-0.4, 0.07, -3.0], bounce: [-0.2, -1.8], apex: 0.8, len: 2.4 } },
      { cap: 'Orange: about 18 m long, ages 8 to 10', txt: 'An orange court is about 18 m by 6.4 m with a net of about 0.8 m. The orange ball is a bit faster and bounces higher than red.', dur: 0.9, hold: 3.6, ballColor: '#ffa31a', cam: { at: [0, 0, 0], d: 32, az: 0, el: 58 },
        A: s(0, 9.6, 'ready'), B: f(0, -9.6, 'ready'),
        marks: [{ t: 'mini', k: 'orange' }, { t: 'zone', x0: -3.2, z0: -9, x1: 3.2, z1: 9, c: C.orange, o: 0.25, label: 'Orange court', ls: 0.9 }],
        ball: { from: [0.3, 1.0, 9.0], to: [-0.4, 0.07, -6], bounce: [-0.3, -4.0], apex: 1.0, len: 2.6 } },
      { cap: 'Green: full court, a slower ball', txt: 'The green ball is used on the full court (23.77 m). It is a little slower and lower than yellow, so rallies are easier.', dur: 0.9, hold: 3.6, ballColor: '#8fd13f', cam: WIDE,
        A: s(0, 12.6, 'ready'), B: f(0, -12.6, 'ready'),
        marks: [lab('Green ball, full court', 0, 0.9, 0, { s: 0.9, bg: 'rgba(60,150,60,.9)' })],
        ball: { from: [0.3, 1.0, 12.0], to: [-0.4, 0.07, -9], bounce: [-0.3, -7.0], apex: 1.3, len: 2.8 } },
      { cap: 'Yellow: the normal ball', txt: 'Players move to the yellow ball once they can rally well on the full court. Move up when the child is ready, not by age alone.', dur: 0.9, hold: 3.4, ballColor: '#e8e82a', cam: WIDE,
        marks: [lab('Yellow ball: full court', 0, 0.9, 0, { s: 0.9, bg: 'rgba(160,140,0,.9)' })],
        ball: { from: [0.3, 1.0, 12.0], to: [-0.4, 0.07, -9], bounce: [-0.3, -7.0], apex: 1.5, len: 2.6 } },
      { cap: 'No court? Make one', txt: 'In a car park or society ground, mark a small court with tape and use a low rope net. A wall also works for rallies.', dur: 0.9, hold: 3.4, ballColor: '#ff6a4a', cam: { at: [0, 0, 0], d: 24, az: 0, el: 58 },
        A: s(0, 5.0, 'ready'), B: f(0, -5.0, 'ready'),
        marks: [{ t: 'zone', x0: -2.2, z0: -4.5, x1: 2.2, z1: 4.5, c: C.gold, o: 0.3, label: 'Tape court, 9 m x 4.4 m', ls: 0.8 }] },
    ],
  },

  // ------------------------------------------------------------------ GRIP
  {
    id: 'grip', title: 'Grips: forehand, serve and two hands', cam: { at: [0.1, 0.92, 5.9], d: 3, az: 172, el: 6 }, ballColor: '#ff6a4a',
    blurb: 'Shake hands for the forehand, hold a hammer for serve and volley, and two hands for the backhand.',
    actors: pick('A'),
    init: { A: s(0, 6.0, 'relaxed') },
    again: { cap: 'Change the grip, again and again', reps: 4, slowRate: 0.4, txt: 'Shake hands, turn to the hammer, add the second hand, and back. Loosen, turn the handle with your fingers, close. Slowly first, then at real speed.', steps: [
      { A: { pose: SHOW(-90) }, dur: 0.5, hold: 0.45, say: 'Forehand: shake hands', hand: { ...H_FH, lit: 'edge', az: 62, el: 14, big: true } },
      { A: { pose: SHOW(-45), via: [{ at: 0.5, pose: SHOW(-68, { gl: 1 }) }] }, dur: 0.5, hold: 0.45, say: 'Serve and volley: hammer', hand: { ...H_CON, az: 62, el: 14, big: true } },
      { A: { pose: TWO }, dur: 0.5, hold: 0.45, say: 'Backhand: second hand on', hand: { ...H_TWO, big: true } },
    ] },
    steps: [
      { cap: 'Forehand: shake hands', txt: 'Hold the racket by its throat with your other hand, edge up like a wall. Now shake hands with the handle and close your fingers round it. The palm is behind the racket and pushes the ball.', dur: 0.9, hold: 3.0,
        A: s(0, 6.0, SHOW(-90)), hand: { ...H_FH, big: true } },
      { cap: 'Serve and volley: hold a hammer', txt: 'Loosen your fingers and turn your hand a little over the top (the top edge is green), as if you hold a hammer. This is the continental grip, for serves, volleys and slices.', dur: 0.9, hold: 3.2,
        A: { ...s(0, 6.0, SHOW(-45)), via: [{ at: 0.5, pose: SHOW(-68, { gl: 1 }) }] }, hand: { ...H_CON, big: true } },
      { cap: '✗ Not like this: palm underneath', txt: 'If you pick the racket up flat from the ground, the palm slides under the handle. The ball then goes down into the net, and a serve will not work. Shake hands again.', dur: 0.8, hold: 2.8, bad: true, say: 'Palm under the handle',
        A: s(0, 6.0, SHOW(-165)), hand: { title: 'Palm underneath', lit: 'edge', bad: true, note: 'Too far from the top edge', az: 74, el: 18, big: true } },
      { cap: 'Two-handed backhand: both hands touch', txt: 'Right hand low in the hammer grip. Put the left hand just above it, as if it shakes hands from the other side. The hands touch, with no gap. Left-handed? Swap everything.', dur: 1.0, hold: 3.4,
        A: s(0, 6.0, TWO), hand: { ...H_TWO, big: true } },
      { cap: 'Loose, then firm, then loose', txt: 'Hold it like a small bird: relaxed between shots. Close your fingers firmly just as you hit, then relax again. A tight hand all the time makes a stiff swing.', dur: 2.6, hold: 1.4,
        A: { ...s(0, 6.0, SHOW(-90, { gl: 1 })), via: [{ at: 0.2, pose: SHOW(-90, { gl: 1 }) }, { at: 0.3, pose: SHOW(-90) }, { at: 0.42, pose: SHOW(-90) }, { at: 0.55, pose: SHOW(-90, { gl: 1 }) }, { at: 0.72, pose: SHOW(-90, { gl: 1 }) }, { at: 0.8, pose: SHOW(-90) }, { at: 0.9, pose: SHOW(-90) }] }, hand: { title: 'Loose → firm → loose', az: 215, el: 8, big: true } },
    ],
  },

  // ------------------------------------------------------------------ READY
  {
    id: 'ready', title: 'Ready position and split step', cam: { at: 'A', d: 5.6, az: 28, el: 8 }, mini: 'red', ballColor: '#ff6a4a',
    blurb: 'Feet wide, knees bent, racket up. A tiny hop as the opponent hits makes the first step fast. Step 1, step 2, bend. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: pick('A', 'B'),
    init: { A: s(0, 5.9, 'relaxed'), B: f(0, -5.0, 'ready'), ball: [0.15, 1.1, -5.3] },
    steps: [
      { cap: 'Racket up, head up', txt: 'Racket in front of your chest, left hand on the throat. Eyes up on the ball, not on the floor.', dur: 0.7, hold: 2.4, A: s(0, 5.9, 'ready'), cam: { at: 'A', d: 3.8, az: 150, el: 6 } },
      { cap: 'Feet: step 1 and step 2', txt: 'Step 1: put your RIGHT foot out so it is a little wider than your shoulder. Step 2: put your LEFT foot out to match. Toes point at the net.', foot: [{ f: 'R', n: 1, say: 'wide of your hip', still: true }, { f: 'L', n: 2, say: 'out to match', still: true }], dur: 0.8, hold: 3, cam: { at: 'A', d: 4.4, az: 150, el: 26 },
        marks: [foot('A', 'R', 1), foot('A', 'L', 2)] },
      { cap: 'Bend your knees', txt: 'Bend your knees, as if you were about to sit on a low chair. Your knees are over your toes and your chest is up. Weight on the balls of the feet, never the heels.', dur: 0.8, hold: 3, A: s(0, 5.9, 'kneesBent'), cam: SIDE(4.4) },
      { cap: 'Split step: hop as they hit', txt: 'Step 1: when the opponent is about to hit, do a tiny hop. Your feet leave the ground for a moment. Keep your knees soft.', foot: { f: 'B', say: 'tiny hop, land together' }, hold: 0.3, A: { ...s(0, 5.9, 'splitLand'), ...hop() }, B: f(0, -5.0, 'fhContact'), cam: { at: 'A', d: 4.6, az: 38, el: 6 },
        ball: { from: 'B.racket', to: [1.4, 1.1, 5.5], bounce: [0.9, 2.2], apex: 1.4, len: 2.4 } },
      { cap: 'Land wide and bend', txt: 'Step 2: land on both feet at the same moment as the opponent hits. Feet wide, knees bent. Now you can push off to either side.', foot: { f: 'B', say: 'down together, wide', still: true }, dur: 0.8, hold: 1.6, A: s(0, 5.9, 'splitLand'), cam: { at: 'A', d: 4.4, az: 150, el: 22 },
        marks: [foot('A', 'R', 1), foot('A', 'L', 2)] },
      { cap: 'Push off to the ball', txt: 'Which foot first? The foot on the side the ball is going. For a ball on your right: Step 1: push off and step the RIGHT foot out. Step 2: the LEFT foot closes up. Step 3: RIGHT foot out again. Step 4: LEFT foot closes up. Step 5: the RIGHT foot reaches out wide. Stay low and bend.', foot: [{ f: 'R', n: 1, say: 'out to the side', u: .5 }, { f: 'L', n: 2, say: 'closes up', u: .45 }, { f: 'R', n: 3, say: 'out again', u: .8 }, { f: 'L', n: 4, say: 'closes up' }, { f: 'R', n: 5, say: 'out wide, reach' }], dur: 5, hold: 1.4, A: s(1.1, 5.9, 'sideReach'), cam: { at: [0.5, 0.9, 5.9], d: 7, az: 40, el: 10 } },
      { cap: 'Back to ready', txt: 'After every hit, go back to the middle: Step 1: the RIGHT foot pushes back in. Step 2: the LEFT foot steps out to the left. Step 3: the RIGHT foot closes, and you bend your knees again. Ready, hop, move, hit, recover.', foot: [{ f: 'R', n: 1, say: 'pushes back in', u: .5 }, { f: 'L', n: 2, say: 'out to the left' }, { f: 'R', n: 3, say: 'closes, ready' }], dur: 3, hold: 2.2, A: s(0, 5.9, 'kneesBent'), B: f(0, -5.0, 'ready'), cam: { at: 'A', d: 5.2, az: 28, el: 8 } },
    ],
  },

  // ------------------------------------------------------------------ FOREHAND
  {
    id: 'forehand', title: 'The forehand', cam: SIDE(5.8), mini: 'red', ballColor: '#ff6a4a',
    blurb: 'Turn, drop the racket, swing forward to a point in front, and finish over the other shoulder. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: { A: ACT.A, P: noR(ACT.P) },
    init: { A: s(1.4, 5.9, 'ready'), P: f(-0.6, -4.4, 'feed'), ball: [-0.9, 1.15, -4.9] },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [1.4, 1.0, 5.6], d: 4.6, az: 90, el: 6 }, trace: 'racket', pathFrom: 3, pathTo: 4, steps: [
      { of: 'init', say: 'Ready' },
      { of: 1, dur: 0.6, hold: 0.1, say: 'Turn: racket back' },
      { of: 2, dur: 0.35, hold: 0, say: 'Drop it low' },
      { of: 3, dur: 0.28, hold: 0.05, say: 'Step in and hit' },
      { of: 4, dur: 0.4, hold: 0.5, say: 'Finish over the shoulder' },
      { of: 5, dur: 0.7, hold: 0.4, say: 'Recover' },
    ] },
    steps: [
      { cap: 'Ready, with a feed on the way', txt: 'The parent tosses the ball softly so it bounces once. You wait in the ready position, knees bent, and do a tiny split-step hop as the ball is fed.', dur: 0.7, hold: 1.6, cam: { at: 'A', d: 4.6, az: 62, el: 8 }, hand: H_FH },
      { cap: 'Turn: racket back', txt: 'As soon as you see the ball is on your right, pivot: turn your shoulders and hips and take the racket back. Left hand stays up to point. Bend your knees.', dur: 0.9, hold: 0.4, cam: SIDE(5.2),
        A: s(1.4, 5.9, 'fhTurn'), P: f(-0.6, -4.4, 'feedToss'),
        ball: feedIn('P.hand', 2, [1.3, 3.4], 1.7) },
      { cap: 'Drop the racket low', txt: 'Let the racket head drop below the ball. Bend the knees a little. Eyes on the ball.', dur: 0.7, hold: 0.3, A: s(1.4, 5.9, 'fhBack') },
      { cap: 'Step in, swing and hit', txt: 'Step 1: step the LEFT foot toward the net into the ball. Step 2: swing from low to high and meet the ball in front of your body, about at waist height. Keep your wrist firm.', foot: { f: 'L', n: 1, say: 'steps to the net' }, dur: 0.8, hold: 2.4, A: s(1.4, 5.4, 'fhContact'),
        ball: outTo([-1.0, 0.07, -5.8], [-0.7, -3.4], 1.3) },
      { cap: 'Finish over the shoulder', txt: 'Let the racket carry on up and over your left shoulder. Your weight is on the front foot. This follow-through gives you control.', dur: 0.8, hold: 2.2, A: s(1.4, 5.4, 'fhFollow') },
      { cap: 'Recovery steps', txt: 'Step 1: step back with the RIGHT foot. Step 2: the LEFT foot goes back to the middle. Step 3: the RIGHT foot sets your ready stance, and you bend your knees. Every hit, then recover.', foot: [{ f: 'R', n: 1, say: 'steps back', u: .6 }, { f: 'L', n: 2, say: 'back to the middle' }, { f: 'R', n: 3, say: 'ready, knees bent' }], dur: 3, hold: 1.8, A: s(0.6, 5.9, 'kneesBent') },
    ],
  },

  // ------------------------------------------------------------------ BACKHAND
  {
    id: 'backhand', title: 'The backhand (two hands)', cam: { at: 'A', d: 5.6, az: 205, el: 10 }, mini: 'red', ballColor: '#ff6a4a',
    blurb: 'Two hands on the racket for control. Turn the other way, hit in front, finish high. One-handed is for later.',
    actors: { A: ACT.A, P: noR(ACT.P) },
    init: { A: s(-0.4, 5.9, 'ready'), P: f(0.4, -4.4, 'feed'), ball: [0.9, 1.15, -4.9] },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [-0.4, 1.0, 5.7], d: 4.6, az: 215, el: 8 }, trace: 'racket', pathFrom: 2, pathTo: 3, steps: [
      { of: 'init', say: 'Ready' },
      { of: 1, dur: 0.7, hold: 0.2, say: 'Turn, both hands on' },
      { of: 2, dur: 0.5, hold: 0.05, say: 'Hit in front, arms long' },
      { of: 3, dur: 0.4, hold: 0.7, say: 'Finish up and over' },
      { of: 'init', dur: 0.6, hold: 0.3 },
    ] },
    steps: [
      { cap: 'Second hand on the racket', txt: 'Hold with your usual grip low, and put the left hand above it, close to the right. Both hands stay on the handle.', dur: 0.8, hold: 2.4, A: s(-0.4, 5.9, TWO), cam: { at: 'A', d: 3.6, az: 200, el: 14 }, hand: { ...H_TWO, big: true } },
      { cap: 'Turn: shoulders to the left', txt: 'When the ball comes to your left side, turn your shoulders and take the racket back to the left hip. Both hands move together.', dur: 0.9, hold: 0.4, cam: { at: 'A', d: 5.4, az: 230, el: 12 },
        A: s(-0.4, 5.9, 'bhTurn'), P: f(0.4, -4.4, 'feedToss'), ball: feedIn('P.hand', 1, [-0.6, 3.4], 1.7) },
      { cap: 'Hit in front, arms long', txt: 'Drop the racket head a little below the ball, then swing both arms forward and meet the ball in front of your body. Keep your eyes on the ball. Stay sideways to the net a little.', dur: 0.8, hold: 2.4, A: { ...s(-0.4, 5.9, 'bhContact'), via: [{ at: 0.45, pose: 'bhBack' }] },
        ball: outTo([1.0, 0.07, -5.8], [0.8, -3.4], 1.3) },
      { cap: 'Finish up and over', txt: 'The racket finishes high near the opposite shoulder. Hold the finish for a moment.', dur: 0.8, hold: 2.2, A: s(-0.4, 5.9, 'bhFollow') },
      { cap: 'One-handed: left arm swings back', txt: 'Older and taller players can try a one-handed backhand. The left arm stretches out behind for balance. Most kids start with two hands.', dur: 1.0, hold: 3, A: s(-0.4, 5.9, 'bh1Contact'), cam: { at: 'A', d: 5.6, az: 215, el: 10 }, ball: { hide: true } },
    ],
  },

  // ------------------------------------------------------------------ THROW (serve step 1)
  {
    id: 'throw', title: 'Serve step 1: throw and toss', cam: { at: 'A', d: 5.4, az: 100, el: 8 }, ballColor: '#ff6a4a',
    blurb: 'A serve is a throw with a racket. First learn the throw, then the toss. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: { A: noR(ACT.A) },
    init: { A: s(0, 10.5, 'ready'), ball: [0.4, 1.2, 10.2] },
    steps: [
      { cap: 'Throw like a baseball', txt: 'Stand sideways to the court. The throwing arm goes back with the elbow high. The other arm points at where the ball will go.', dur: 0.9, hold: 2.6, A: s(0, 10.5, 'throwBack') },
      { cap: 'Step and throw up and over', txt: 'Step 1: the front (LEFT) foot steps toward the target. Step 2: the RIGHT (back) foot follows as you turn your hips and chest and throw over the top. Reach up as far as you can at the end.', foot: [{ f: 'L', n: 1, say: 'front, to the target' }, { f: 'R', n: 2, say: 'back foot follows' }], dur: 2, hold: 2.4, A: s(0, 9.9, 'throwRelease'),
        ball: { from: 'A.hand', to: [0.0, 0.07, -3.0], apex: 2.0, bounce: [0.0, 4.0], len: 2.4 } },
      { cap: 'Now practise the toss', txt: 'The toss is a lift with the other arm. Lift the ball straight up like a ladder, and release at eye height. Aim to catch it in front of you.', dur: 0.8, hold: 0.5, A: s(0, 10.5, 'serveSet'),
        ball: { from: 'A.lhand', to: 'A.lhand', apex: 0, len: 1.2, trail: false } },
      { cap: 'Toss to the 12 o\'clock spot', txt: 'Toss the ball a little in front of your front foot, about as high as your racket can reach. A good toss lands a little in front of you.', dur: 0.8, hold: 2.4, A: { ...s(0, 10.5, 'serveToss'), ...DOWN },
        ball: { from: 'A.lhand', to: [0.15, 0.07, 9.4], apex: 1.7, len: 2.2, trail: '#ffffff' } },
    ],
  },

  // ------------------------------------------------------------------ SERVE
  {
    id: 'serve', title: 'The serve', cam: { at: 'A', d: 5.8, az: 105, el: 8 },
    blurb: 'Stance, toss, bend the knees, push up and hit, finish. Serve into the box diagonally across the net. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: pick('A'),
    init: { A: s(1.2, 12.3, 'serveSet'), ball: [1.5, 1.0, 11.6] },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [1.2, 1.3, 12.1], d: 5.2, az: 95, el: 5 }, trace: 'racket', pathFrom: 4, pathTo: 5, steps: [
      { of: 'init', dur: 0.5, hold: 0.5, say: 'Side-on, racket and ball together' },
      { of: 1, dur: 0.5, hold: 0, say: 'Toss up, straight arm' },
      { of: 2, dur: 0.3, hold: 0, say: 'Bend your knees' },
      { of: 3, dur: 0.25, hold: 0, say: 'Racket up behind you' },
      { of: 4, hold: 0.1, say: 'Push up, hit at the top, land soft' },
      { of: 5, dur: 0.5, hold: 1.0, say: 'Land and step in', cam: undefined },
    ] },
    steps: [
      { cap: 'Stance: feet first', txt: 'Step 1: stand behind the baseline, a little right of the centre mark, front (LEFT) foot pointing at the right net post. Step 2: RIGHT (back) foot parallel to the baseline, feet about shoulder width apart. Ball in the left hand.', foot: [{ f: 'L', n: 1, say: 'front, toes to the post', still: true }, { f: 'R', n: 2, say: 'back, along the line', still: true }], dur: 0.9, hold: 2.4, A: s(1.2, 12.3, 'serveSet'), cam: { at: [1.2, 0.5, 12.3], d: 5.2, az: 100, el: 30 },
        marks: [foot('A', 'L', 1), foot('A', 'R', 2)],
        ball: { from: 'A.lhand', to: 'A.lhand', apex: 0, len: 2.5, trail: false } },
      { cap: 'Toss up, straight arm', txt: 'Rock your weight onto the back foot. Lift the toss arm straight up and let go of the ball at about eye height. Look at the ball. The racket arm swings down and back.', dur: 0.9, hold: 0.3, A: { ...s(1.2, 12.3, 'serveToss'), ...DOWN }, cam: { at: 'A', d: 5.8, az: 105, el: 8 }, hand: H_CON,
        ball: { from: 'A.lhand', to: 'A.racket', until: 3, apex: 0.35, trail: '#ffffff' } },
      { cap: 'Bend your knees', txt: 'Bend your knees deep, like sitting on a low chair, while the toss arm points at the ball. Your legs are the spring that powers the serve.', dur: 0.7, hold: 0.3, A: s(1.2, 12.3, 'serveBend') },
      { cap: 'Trophy position', txt: 'Toss arm points at the ball, racket arm bent with the racket head up and back, like holding a trophy. Knees stay bent. Eyes on the ball.', dur: 0.6, hold: 0.3, A: s(1.2, 12.3, 'serveTrophy') },
      { cap: 'Push up, reach and hit', txt: 'Push up from your legs until your toes leave the ground. The racket drops behind your back, then the elbow leads and the arm reaches up. Hit at the very top of your reach. Beginners can stay on their toes.', hold: 2.0, A: { ...s(1.2, 11.9, 'serveLand'), ...SERVE_UP },
        ball: { from: 'A.racket', t: 'hit', to: [-0.5, 0.07, -9.0], bounce: [-2.3, -4.6], apex: 0.6, apex2: 0.9 } },
      { cap: 'Land and step in', txt: 'Land on the LEFT (front) foot, toes first, with the knee bent over the toes. The racket sweeps down across your body, and the RIGHT foot steps into the court. Then get ready for the next ball.', foot: [{ f: 'L', n: 1, say: 'lands first, knee bent' }, { f: 'R', n: 2, say: 'steps into the court' }], dur: 2, hold: 2.2, A: s(1.2, 11.5, 'serveFollow'), cam: { at: [1.2, 0.8, 11.9], d: 6.5, az: 70, el: 12 } },
      { cap: 'Where it lands', txt: 'From the right side, the ball goes diagonally across into the far left service box. It must land in the box, or on its lines.', dur: 1, hold: 3.2, cam: NEAR_HALF,
        A: s(1.2, 12.3, 'kneesBent'), marks: [{ t: 'zone', x0: -4.115, z0: -6.4, x1: 0, z1: 0, c: C.good, o: 0.4, label: 'Target box', ls: 0.8 }, { t: 'arrow', pts: [[1.2, 11.6], [-2.2, -3]], c: C.gold, w: 0.12 }] },
    ],
  },

  // ------------------------------------------------------------------ RETURN
  {
    id: 'return', title: 'Returning the serve', cam: { at: [0, 0.8, 6], d: 22, az: 20, el: 24 },
    blurb: 'Stand ready behind the baseline, split step, take a short backswing and hit it back deep. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: pick('A', 'B'),
    init: { A: s(-2.9, 12.5, 'ready'), B: f(1.2, -12.3, 'serveSet'), ball: [1.5, 1.0, -11.6] },
    steps: [
      { cap: 'Stand ready and in position', txt: 'Stand near the baseline, a step or two behind it for a fast serve and further in for a slow one. Be wide: the serve goes to the box in front of you.', dur: 0.8, hold: 2.2, cam: { at: [0, 0.8, 4], d: 30, az: 10, el: 40 } },
      { cap: 'Split step as they hit', txt: 'Hop as the server hits the ball and land on both feet. Then you can push off in any direction.', foot: { f: 'B', say: 'hop, land together' }, hold: 0.2, B: f(1.2, -12.3, 'serveContact'), A: { ...s(-2.9, 12.5, 'splitLand'), ...hop() },
        ball: { from: 'B.racket', to: [-2.0, 0.07, 3.0], bounce: [-2.0, 6.0], apex: 0.7, apex2: 1.2, len: 2.0 } },
      { cap: 'Short backswing, side step', txt: 'The serve is fast, so take the racket back only a little. Step 1: push off and step the RIGHT foot out. Step 2: the LEFT foot closes up. Step 3: the RIGHT foot goes out wide. Turn your shoulders and bend your knees.', foot: [{ f: 'R', n: 1, say: 'out to the right', u: .65 }, { f: 'L', n: 2, say: 'closes up' }, { f: 'R', n: 3, say: 'out wide' }], dur: 3, hold: 0.3, A: s(-1.9, 12.5, 'fhTurn'), cam: { at: [-1, 0.8, 9], d: 14, az: 30, el: 18 } },
      { cap: 'Block it back deep', txt: 'Meet the ball in front and push it back deep, towards the far baseline. A deep return is a good return.', dur: 0.6, hold: 2.6, A: s(-1.9, 12.5, 'fhContact'),
        ball: outTo([1.0, 0.07, -11.0], [1.5, -8.0], 1.5) },
      { cap: 'Recovery steps', txt: 'After your return, side-step to the middle behind the baseline: Step 1 RIGHT foot out, Step 2 LEFT foot closes, Step 3 RIGHT foot out, Step 4 LEFT foot closes. Bend your knees. The rally has begun.', foot: [{ f: 'R', n: 1, say: 'out to the right', u: .45 }, { f: 'L', n: 2, say: 'closes', u: .45 }, { f: 'R', n: 3, say: 'out again' }, { f: 'L', n: 4, say: 'closes, ready' }], dur: 4, hold: 2.2, A: s(-0.3, 12.5, 'kneesBent'), cam: { at: [0, 0.8, 4], d: 30, az: 10, el: 40 } },
    ],
  },

  // ------------------------------------------------------------------ VOLLEY
  {
    id: 'volley', title: 'The volley', cam: { at: 'A', d: 5.5, az: 60, el: 10 }, mini: 'red', ballColor: '#ff6a4a',
    blurb: 'Hit the ball out of the air near the net. Racket in front, short punch, no big swing. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: { A: ACT.A, P: ACT.P },
    init: { A: s(0.9, 2.0, 'volleyReady'), P: f(0.0, -4.0, 'feed'), ball: [0.0, 1.1, -4.5] },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0.9, 1.0, 1.7], d: 4.4, az: 70, el: 8 }, steps: [
      { of: 'init', say: 'Racket up' },
      { of: 1, dur: 0.5, hold: 0.05, say: 'Step and punch' },
      { of: 2, dur: 0.25, hold: 0.7, say: 'Short and firm, no swing' },
      { of: 'init', dur: 0.5, hold: 0.3 },
    ] },
    steps: [
      { cap: 'Close to the net, racket up', txt: 'Stand about two or three big steps from the net. Racket head up in front, in your line of sight, with a continental grip.', dur: 0.8, hold: 2.4, cam: { at: 'A', d: 4.4, az: 50, el: 8 }, hand: H_CON },
      { cap: 'Step and punch', txt: 'Step 1: split step as the ball is hit. Step 2: step toward the ball with your LEFT foot, and bend your knees. Punch forward with a short, firm push. No backswing!', foot: { f: 'L', n: 1, say: 'steps to the ball' }, dur: 0.8, hold: 2.4, cam: { at: 'A', d: 5.6, az: 70, el: 10 },
        P: f(0.0, -4.0, 'fhContact'), A: s(0.9, 1.4, 'volleyFH'), ball: feedIn('P.racket', 1, null, 0.6) },
      { cap: 'Keep the racket in front', txt: 'Hit it in front of your body and stop. The racket does not go back behind you. Then take a small step back into ready.', dur: 0.7, hold: 2.4, A: s(0.9, 1.4, 'volleyFH'),
        ball: outTo([-1.0, 0.07, -5.5], [-0.5, -3.5], 0.5) },
      { cap: 'Backhand volley', txt: 'For a ball on your left, Step 1: split step. Step 2: step across with the RIGHT foot, toes toward the ball. Turn your shoulders a little and push the racket across the front. Left hand helps on the throat first.', foot: { f: 'R', n: 1, say: 'across to the ball' }, dur: 0.9, hold: 2.4, A: s(0.2, 1.5, 'volleyBH'), cam: { at: 'A', d: 5.2, az: 150, el: 10 } },
      { cap: 'Low ball: bend your knees', txt: 'For a low ball, step 1 toward the ball, step 2 and bend your knees low. Keep the racket face open. Do not bend only at the waist.', dur: 0.9, hold: 2.6, A: s(0.5, 1.5, 'volleyLow'), cam: SIDE(4.6) },
    ],
  },

  // ------------------------------------------------------------------ SMASH
  {
    id: 'smash', title: 'The overhead smash', cam: { at: 'A', d: 5.6, az: 100, el: 10 },
    blurb: 'Like a serve without the toss. Point up at the ball, get side-on, reach and hit down. Light smashes only for young kids. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: { A: ACT.A, P: ACT.P },
    init: { A: s(0.3, 4.4, 'kneesBent'), P: f(0.2, -3.0, 'feed'), ball: [0.3, 1.2, -3.4] },
    again: { txt: 'Now all of it without stopping: once slowly with the words, then at real speed. Say the words aloud, then copy it.', cam: { at: [0.3, 1.2, 5.2], d: 5.6, az: 90, el: 6 }, trace: 'racket', pathFrom: 4, pathTo: 4, steps: [
      { of: 'init', say: 'Ready' },
      { of: 0, dur: 0.3, hold: 0 },
      { of: 1, dur: 0.9, hold: 0, say: 'Turn and shuffle back' },
      { of: 2, dur: 0.4, hold: 0.1, say: 'Point at the ball' },
      { of: 3, hold: 0.1, say: 'Push up, hit at the top, land soft' },
      { of: 4, dur: 0.5, hold: 0.7, say: 'Land and recover' },
    ] },
    steps: [
      { cap: 'A high ball (a lob)', txt: 'The ball goes high over your head. Do not wait, move.', dur: 0.8, hold: 0.4, P: f(0.2, -3.0, 'feedToss'),
        ball: { from: 'P.hand', to: [0.35, 2.2, 5.5], apex: 4.5, len: 2.8 }, cam: { at: [0, 1, 2.5], d: 12, az: 90, el: 14 } },
      { cap: 'Turn, then shuffle back', txt: 'Step 1: pivot and turn side-on, racket up behind your head, other hand pointing at the ball. Step 2, 3, 4: small side steps backwards under the ball. Never run backwards facing the net.', dur: 1.0, hold: 0.4, A: s(0.3, 5.9, 'pivotBack'), cam: SIDE(5.6) },
      { cap: 'Point and set your feet', txt: 'Stop under the ball with your feet apart and knees bent. Point at the ball with your left hand and keep your eyes on it.', foot: { f: 'B', say: 'apart, knees bent', still: true }, dur: 0.8, hold: 0.4, A: s(0.3, 5.9, 'smashPrep'), footprints: false, marks: [foot('A', 'R', 1), foot('A', 'L', 2)] },
      { cap: 'Bend, push up, hit', txt: 'Bend your knees, then push up. Reach to the highest spot and hit the ball down into the far court. Keep the hop small, and land softly on both feet with your knees bent.', foot: { f: 'B', say: 'soft landing' }, hold: 1.8, A: { ...s(0.35, 5.9, 'kneesBent'), ...SMASH_UP },
        ball: { from: 'A.racket', t: 'hit', to: [-1.0, 0.07, -8.0], bounce: [-0.8, -5.0], apex: 0.2, apex2: 1.4 } },
      { cap: 'Land and recover', txt: 'Toes first, then heels. Both knees bend and stay over your toes, with no thump. Then get ready for the next ball.', dur: 0.8, hold: 2.2, A: s(0.35, 5.9, 'kneesBent') },
    ],
  },

  // ------------------------------------------------------------------ SLICE
  {
    id: 'slice', title: 'Slice: a first look', cam: SIDE(5.6), ballColor: '#ffa31a',
    blurb: 'A slice swings high to low with an open face. It keeps the ball low and slow. For orange ball and up. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: { A: ACT.A, P: noR(ACT.P) },
    init: { A: s(0.95, 9.4, 'ready'), P: f(-0.6, -2.5, 'feed'), ball: [-0.9, 1.15, -3.0] },
    steps: [
      { cap: 'What a slice does', txt: 'The racket brushes down and under the ball, so it spins backwards. The ball stays low, floats and bounces softly.', dur: 0.8, hold: 2.6, cam: NEAR_HALF },
      { cap: 'Racket high, side-on', txt: 'Turn your shoulders and take the racket back above the ball, face a little open (tilted up).', dur: 0.9, hold: 0.4, cam: SIDE(5.4), A: s(0.95, 9.4, 'sliceHigh'), P: f(-0.6, -2.5, 'feedToss'),
        ball: feedIn('P.hand', 1, [1.4, 6.5], 1.5) },
      { cap: 'High to low, through the ball', txt: 'Step 1: step the LEFT foot in. Step 2: swing forward and slightly down, with the face open. Contact the ball in front. Bend your knees.', foot: { f: 'L', n: 1, say: 'steps in' }, dur: 0.8, hold: 2.4, A: s(0.95, 9.4, 'sliceContact'),
        ball: outTo([-1.0, 0.07, -8.0], [-0.8, -5.0], 0.9) },
      { cap: 'Finish out in front', txt: 'Finish with the racket forward and low, not wrapping over the shoulder. Stay balanced.', dur: 0.8, hold: 2.2, A: s(0.95, 9.4, 'sliceFollow') },
    ],
  },

  // ------------------------------------------------------------------ FOOTWORK
  {
    id: 'footwork', title: 'Footwork and recovery', cam: { at: [0.5, 0.7, 9.4], d: 6.5, az: 14, el: 24 }, mini: 'orange', ballColor: '#ffa31a',
    blurb: 'Small, quick steps to get to the ball, then back to the middle after every shot. Step by step: shuffle, set, hit, recover. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: pick('A'),
    init: { A: s(0, 9.4, 'kneesBent') },
    steps: [
      { cap: 'The home spot', txt: 'Your home spot is the middle of the baseline. Stand there with your knees bent, ready to go either way. Return here between shots.', dur: 0.7, hold: 2.4, marks: [{ t: 'disc', x: 0, z: 9.4, r: 0.55, c: C.gold, label: 'Home', ls: 0.5 }] },
      { cap: 'Shuffle right: step 1', txt: 'Which foot first? The foot on the side you are going. To go right, Step 1: the RIGHT foot steps out to the side. Keep your knees bent and face the net.', foot: { f: 'R', n: 1, say: 'out to the side' }, dur: 0.8, hold: 2.6, A: s(0.35, 9.4, 'shufOut'), footprints: false, cam: { at: [0.3, 0.7, 9.4], d: 5, az: 18, el: 26 },
        marks: [foot('A', 'R', 1)] },
      { cap: 'Shuffle right: step 2', txt: 'Step 2: the LEFT foot slides in to meet the RIGHT foot. Feet close, knees still bent. Never cross your feet.', foot: { f: 'L', n: 2, say: 'slides in, never crosses' }, dur: 0.8, hold: 2.6, A: s(0.7, 9.4, 'shufClose'), footprints: false, cam: { at: [0.5, 0.7, 9.4], d: 5, az: 18, el: 26 },
        marks: [foot('A', 'R', 1), foot('A', 'L', 2)] },
      { cap: 'Step, close, step, close', txt: 'Keep going: Step 1 RIGHT foot out, Step 2 LEFT foot close, Step 3 RIGHT foot out, Step 4 LEFT foot close, and once more: out, close. Say the feet out loud. Stay low and keep the racket up.', foot: [{ f: 'R', n: 1, say: 'out', u: .33 }, { f: 'L', n: 2, say: 'close', u: .33 }, { f: 'R', n: 3, say: 'out', u: .67 }, { f: 'L', n: 4, say: 'close', u: .67 }, { f: 'R', n: 5, say: 'out' }, { f: 'L', n: 6, say: 'close' }], dur: 6, hold: 2.4, A: s(2.4, 9.4, 'shufClose'), cam: { at: [1.2, 0.7, 9.4], d: 7.5, az: 14, el: 28 } },
      { cap: 'Stop, set your feet, hit', txt: 'Stop with a little hop (a split step) and land wide. Bend your knees, turn your hips, and then swing. Never hit while you are still running.', dur: 0.8, hold: 2.4, A: s(2.4, 9.4, 'fhContactOpen'), footprints: false, cam: { at: [2.3, 0.8, 9.4], d: 5, az: 20, el: 20 },
        marks: [foot('A', 'R', 1), foot('A', 'L', 2)] },
      { cap: 'Recovery steps to the middle', txt: 'After the hit, push off your outside (RIGHT) foot and go back with side steps: Step 1 LEFT foot out, Step 2 RIGHT foot close, and again: LEFT out, RIGHT close, LEFT out, RIGHT close. Keep facing the net, knees bent.', foot: [{ f: 'L', n: 1, say: 'out to the left', u: .25 }, { f: 'R', n: 2, say: 'close', u: .3 }, { f: 'L', n: 3, say: 'out', u: .6 }, { f: 'R', n: 4, say: 'close', u: .72 }, { f: 'L', n: 5, say: 'out' }, { f: 'R', n: 6, say: 'close' }], dur: 6, hold: 2.4, A: s(0.2, 9.4, 'shufOutL'), cam: { at: [1.3, 0.7, 9.4], d: 7.5, az: 14, el: 28 },
        marks: [{ t: 'arrow', pts: [[2.4, 9.8], [0.3, 9.8]], c: C.good, w: 0.1 }] },
      { cap: 'Short ball: run in', txt: 'For a short ball, Step 1: push off. Steps 2, 3 and 4: quick steps forward. The last step is a big, bent one. Hit on the move. Then step back.', dur: 1.0, hold: 2.4, A: s(0.3, 5.4, 'lungeFwd'),
        marks: [{ t: 'arrow', pts: [[0.6, 9.4], [0.4, 6]], c: C.blue, w: 0.1 }], cam: { at: [0.3, 0.8, 7.2], d: 11, az: 40, el: 18 } },
      { cap: 'Always come back', txt: 'Walk or step back to the home spot, knees bent. Good players get back to the middle after every shot. Count the steps out loud when you practise.', dur: 1.0, hold: 2.4, A: s(0, 9.4, 'kneesBent'), cam: { at: [0, 0.6, 7.4], d: 12, az: 8, el: 26 },
        marks: [{ t: 'disc', x: 0, z: 9.4, r: 0.55, c: C.gold, label: 'Home', ls: 0.5 }] },
    ],
  },

  // ------------------------------------------------------------------ CROSSOVER AND RUN (ball gets to the racket)
  {
    id: 'crossover', title: 'Run to a wide ball: crossover and set', cam: { at: [1.2, 0.7, 9.4], d: 7.5, az: 14, el: 26 }, mini: 'orange', ballColor: '#ffa31a',
    blurb: 'When the ball is far away, turn, cross over, take small steps to set your feet, hit, and recover. Step 1, step 2, step 3, bend. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: pick('A', 'B'),
    init: { A: s(0, 9.4, 'kneesBent'), B: f(0, -9.4, 'ready'), ball: [0.2, 1.1, -9.8] },
    steps: [
      { cap: 'Split step as they hit', txt: 'The opponent hits it wide to your right. Hop and land on both feet (split step) so you are ready to go.', foot: { f: 'B', say: 'hop, land together' }, hold: 1.0, A: { ...s(0, 9.4, 'splitLand'), ...hop() }, B: f(0, -9.4, 'fhContact'),
        ball: { from: 'B.racket', to: [3.3, 1.0, 9.6], bounce: [3.2, 3.0], apex: 1.8, len: 2.4 }, cam: { at: [1.4, 1.0, 7.5], d: 12, az: 14, el: 26 } },
      { cap: 'Step 1: turn the right foot', txt: 'Step 1: pivot. Turn on your LEFT foot and point your RIGHT foot where you are going. Your hips and shoulders turn too. Bend your knees.', foot: { f: 'R', n: 1, say: 'turns to where you go' }, dur: 0.8, hold: 0.5, A: s(0, 9.4, 'shufOut', -30), footprints: false, ball: { hide: true }, cam: { at: [0.5, 0.7, 9.4], d: 4.8, az: 20, el: 26 },
        marks: [foot('A', 'R', 1)] },
      { cap: 'Step 2: cross over', txt: 'Step 2: the LEFT foot crosses over in front of the RIGHT foot and lands far out. Run on the balls of your feet.', foot: { f: 'L', n: 2, say: 'crosses over in front' }, dur: 0.8, hold: 0.5, A: s(0.9, 9.4, 'crossA', -30), footprints: false, cam: { at: [0.9, 0.7, 9.4], d: 5, az: 20, el: 26 },
        marks: [foot('A', 'L', 2)] },
      { cap: 'Step 3: right foot out wide', txt: 'Step 3: the RIGHT foot swings out wide, pointing where you are going. Keep the racket back and the eyes on the ball.', foot: { f: 'R', n: 3, say: 'swings out wide' }, dur: 0.8, hold: 0.5, A: s(1.8, 9.4, 'crossB', -30), footprints: false, cam: { at: [1.6, 0.7, 9.4], d: 5, az: 20, el: 26 },
        marks: [foot('A', 'R', 3)] },
      { cap: 'Steps 4 and 5: small steps to set', txt: 'Slow down. Take two tiny steps to set your feet: Step 4 RIGHT foot, Step 5 LEFT foot. Land wide and bend your knees. Now you are balanced.', foot: [{ f: 'R', n: 4, say: 'tiny step' }, { f: 'L', n: 5, say: 'tiny step, land wide' }], dur: 2, hold: 0.5, A: s(0.95, 9.4, 'splitLand'), footprints: false, cam: { at: [2.2, 0.7, 9.4], d: 4.6, az: 20, el: 28 },
        marks: [foot('A', 'R', 4), foot('A', 'L', 5)] },
      { cap: 'Hit from a wide, open stance', txt: 'Turn your hips and swing. Your feet are wide and you push off the right leg. Keep your head still.', dur: 0.7, hold: 2.2, A: s(0.95, 9.4, 'fhContactOpen'), footprints: false, cam: { at: [2.2, 0.8, 9.4], d: 5.5, az: 20, el: 22 },
        marks: [foot('A', 'R', 4), foot('A', 'L', 5)],
        ball: { from: 'A.racket', to: [-1.0, 0.07, -8.5], bounce: [-0.8, -5.5], apex: 1.5 } },
      { cap: 'Recovery steps to the middle', txt: 'Do not watch your shot. Push off your RIGHT foot and side-step home: Step 1 LEFT foot out, Step 2 RIGHT foot close, and again: LEFT out, RIGHT close, LEFT out, RIGHT close. Face the net and bend your knees.', foot: [{ f: 'L', n: 1, say: 'out to the left', u: .3 }, { f: 'R', n: 2, say: 'close', u: .3 }, { f: 'L', n: 3, say: 'out', u: .65 }, { f: 'R', n: 4, say: 'close', u: .65 }, { f: 'L', n: 5, say: 'out' }, { f: 'R', n: 6, say: 'close' }], dur: 6, hold: 2.4, A: s(0.2, 9.4, 'shufOutL'), cam: { at: [1.2, 0.7, 9.4], d: 7.5, az: 14, el: 28 },
        marks: [{ t: 'arrow', pts: [[2.3, 9.8], [0.3, 9.8]], c: C.good, w: 0.1 }] },
      { cap: 'Ready again', txt: 'Back to the home spot, in the ready position. Run, set, hit, recover.', dur: 0.8, hold: 2.2, A: s(0, 9.4, 'kneesBent') },
    ],
  },

  // ------------------------------------------------------------------ OPEN AND CLOSED STANCE
  {
    id: 'stances', title: 'Open and closed stance', cam: SIDE(5.8), mini: 'red', ballColor: '#ff6a4a',
    blurb: 'Where your feet point when you hit. Closed stance: step across. Open stance: feet wide and the hips turn. Both are fine. Shown for a right-hander. Left-handed? Swap every RIGHT and LEFT foot.',
    actors: { A: ACT.A, P: noR(ACT.P) },
    init: { A: s(1.4, 5.9, 'kneesBent'), P: f(-0.6, -4.4, 'feed'), ball: [-0.9, 1.15, -4.9] },
    steps: [
      { cap: 'Two ways to stand', txt: 'The ball is coming to your right. You can hit with a closed stance (step across) or an open stance (feet wide). Look at your feet in each one.', dur: 0.7, hold: 2.6, cam: { at: [1.4, 0.7, 5.9], d: 9, az: 10, el: 32 } },
      { cap: 'Closed stance: step 1', txt: 'Closed stance, Step 1: turn side-on and plant the RIGHT foot, the back foot. Your shoulders turn and the racket goes back.', foot: { f: 'R', n: 1, say: 'back foot, plant it' }, dur: 0.8, hold: 0.4, A: s(1.4, 5.9, 'fhTurn'), footprints: false,
        P: f(-0.6, -4.4, 'feedToss'), ball: feedIn('P.hand', 2, [1.3, 3.4], 1.7), marks: [foot('A', 'R', 1)], cam: { at: [1.4, 0.7, 5.9], d: 7, az: 15, el: 40 } },
      { cap: 'Closed stance: step 2', txt: 'Step 2: the LEFT foot steps across toward the side line, toes pointing to your right. Bend your knees and step into the ball.', foot: { f: 'L', n: 2, say: 'steps across' }, dur: 0.8, hold: 0.4, A: s(1.4, 5.55, 'fhTurnClosed'), footprints: false,
        marks: [foot('A', 'R', 1), foot('A', 'L', 2)] },
      { cap: 'Closed stance: hit', txt: 'Swing as your weight moves onto the front foot. The hips and shoulders turn toward the net. A closed stance feels steady, good when there is time.', dur: 0.6, hold: 2.2, A: s(1.4, 5.55, 'fhContactClosed'), cam: SIDE(5.4),
        ball: outTo([-1.0, 0.07, -5.8], [-0.7, -3.4], 1.3) },
      { cap: 'Open stance: step 1 and step 2', txt: 'Open stance, Step 1: RIGHT foot out wide. Step 2: LEFT foot out wide. Both toes point at the net and your knees are bent. The shoulders turn, the feet stay.', foot: [{ f: 'R', n: 1, say: 'out wide' }, { f: 'L', n: 2, say: 'out wide' }], dur: 2, hold: 2.4, A: s(1.4, 5.9, 'fhTurnOpen'), footprints: false,
        P: f(-0.6, -4.4, 'feed'), ball: { hide: true }, marks: [foot('A', 'R', 1), foot('A', 'L', 2)], cam: { at: [1.4, 0.7, 5.9], d: 7, az: 15, el: 40 } },
      { cap: 'Open stance: hit', txt: 'Push off the right leg and turn your hips fast, so your chest ends up facing the net. Open stance is quick: it is good for wide balls and fast balls.', dur: 0.6, hold: 2.4, A: s(1.4, 5.9, 'fhContactOpen'), cam: SIDE(5.4), footprints: false, dur: 1.1,
        P: f(-0.6, -4.4, 'feedToss'), ball: { from: 'P.hand', to: 'A.racket', t: 0, len: 1.1, bounce: [1.3, 3.4], apex: 1.5 } },
      { cap: 'Which should I use?', txt: 'Closed: when you have time, or a low, short ball. Open: when the ball is fast or wide and you have no time. In both, bend the knees, keep the head still and recover.', dur: 0.8, hold: 3.2, A: s(1.4, 5.9, 'kneesBent'), cam: { at: [1.4, 0.7, 5.9], d: 9, az: 10, el: 32 }, ball: { hide: true },
        marks: [lab('Closed: step across', 2.7, 1.5, 5.9, { s: 0.4 }), lab('Open: feet wide', 0.1, 1.5, 5.9, { s: 0.4 })] },
    ],
  },

  // ------------------------------------------------------------------ RALLY
  {
    id: 'rally', title: 'Rallying: height, depth, cross-court', cam: { at: [0, 0, 0], d: 32, az: 0, el: 54 }, mini: 'orange', ballColor: '#ffa31a',
    blurb: 'Keep the ball in play. Hit over the net with a safe height, aim cross-court and deep, and get the ball back.',
    actors: pick('A', 'B'),
    init: { A: s(2.2, 9.8, 'ready'), B: f(-2.2, -9.8, 'ready') },
    steps: [
      { cap: 'Cross-court is the safe shot', txt: 'The net is lower in the middle, and the diagonal is longer than the straight line. Hitting cross-court is safer.', dur: 0.8, hold: 0.5, B: f(-2.2, -9.8, 'fhContact'),
        marks: [{ t: 'arrow', pts: [[2.2, 9.6], [-2.2, -9.6]], c: C.gold, w: 0.1, label: 'Diagonal: longer', ls: 0.5 }],
        ball: { from: 'B.racket', to: 'A.racket', until: 1, bounce: [2.0, 6.5], apex: 1.5 } },
      { cap: 'A good height over the net', txt: 'Aim about a racket length or more (1 to 1.5 m) above the net. The extra height gives you time to recover.', dur: 0.8, hold: 2.4, A: s(2.2, 9.8, 'fhContact'), cam: { at: [0, 0.6, 0], d: 30, az: 90, el: 8 },
        marks: [{ t: 'ring', x: 0, y: 1.6, z: 0, r: 0.5, c: C.good, label: 'Aim here', ls: 0.4 }],
        ball: { from: 'A.racket', to: 'B.racket', until: 1, bounce: [-2.0, -6.8], apex: 1.8 } },
      { cap: 'Deep is better than short', txt: 'A ball that lands near the baseline gives your opponent less time and less choice. Aim for the back third of the court.', dur: 0.8, hold: 2.6, B: f(-2.2, -9.8, 'fhContact'), cam: { at: [0, 0, 0], d: 30, az: 0, el: 54 },
        marks: [{ t: 'zone', x0: -3.2, z0: -9, x1: 3.2, z1: -6.0, c: C.good, o: 0.35, label: 'Deep zone', ls: 0.5 }],
        ball: { from: 'B.racket', to: 'A.racket', until: 1, bounce: [2.0, 6.6], apex: 1.5 } },
      { cap: 'Rally and count', txt: 'Count each time the ball goes over the net. Beat your own record. Rally first, win points later.', dur: 0.8, hold: 2.6, A: s(2.2, 9.8, 'fhContact'), B: f(-2.2, -9.8, 'fhFollow'), marks: [lab('Rally: 1 2 3 4 5 ...', 0, 0.9, 0, { s: 0.9 })],
        ball: { from: 'A.racket', to: 'B.racket', until: 1, bounce: [-2.0, -6.8], apex: 1.8 } },
      { cap: 'Back to the middle each time', txt: 'Whatever happens, get back towards the middle before the next ball.', dur: 0.9, hold: 2.4, A: s(0.8, 9.8, 'ready'), B: f(-0.8, -9.8, 'ready') },
    ],
  },

  // ------------------------------------------------------------------ SINGLES
  {
    id: 'singles', title: 'Singles: where to stand and aim', cam: WIDE,
    blurb: 'Stay near the middle of the baseline, hit deep to the corners, and come in only to a short ball.',
    actors: pick('A', 'B'),
    init: { A: s(0, 12.6, 'ready'), B: f(0, -12.6, 'ready') },
    steps: [
      { cap: 'Base: the middle of the baseline', txt: 'Between shots, stand on the centre mark. From there you can reach both sides. Move back to it after every hit.', dur: 0.8, hold: 2.6,
        marks: [{ t: 'disc', x: 0, z: 12.6, r: 0.6, c: C.gold, label: 'Your base', ls: 0.6 }] },
      { cap: 'Hit deep and cross-court', txt: 'Rally with deep, cross-court shots to keep the opponent behind the baseline.', dur: 0.8, hold: 2.6, A: s(2.5, 12.6, 'fhContact'),
        marks: [{ t: 'arrow', pts: [[2.5, 11.6], [-2.5, -10.8]], c: C.gold, w: 0.13 }],
        ball: { from: 'A.racket', to: [-2.8, 0.07, -11.2], bounce: [-2.6, -9.0], apex: 2.2, apex2: 1.5 } },
      { cap: 'Change direction', txt: 'When your opponent is out wide, hit the ball down the line or into the open space on the other side.', dur: 0.8, hold: 2.6, A: s(-2.5, 12.6, 'fhContact'), B: f(-2.9, -12.6, 'sideReach'),
        marks: [{ t: 'zone', x0: 0, z0: -11.8, x1: 4.1, z1: -6, c: C.good, o: 0.3, label: 'Open space', ls: 0.6 }],
        ball: { from: 'A.racket', to: [3.2, 0.07, -10.8], bounce: [3.0, -8.8], apex: 2.0, apex2: 1.5 } },
      { cap: 'Short ball: go in', txt: 'If the ball lands short (inside the service line), step in and hit it. Then follow it to the net or return to base.', dur: 0.9, hold: 2.8, B: f(0, -12.6, 'ready'), A: s(0, 12.0, 'lungeFwd'),
        marks: [{ t: 'zone', x0: -4.115, z0: 0, x1: 4.115, z1: 6.4, c: C.good, o: 0.3, label: 'Short ball zone', ls: 0.6 }, { t: 'arrow', pts: [[0, 12], [0.2, 6]], c: C.blue, w: 0.13 }] },
      { cap: 'Serve and return deep', txt: 'Your plan: get the serve in, return deep, rally with patience, and attack the short ball.', dur: 0.9, hold: 3, A: s(0, 12.6, 'ready') },
    ],
  },

  // ------------------------------------------------------------------ DOUBLES
  {
    id: 'doubles', title: 'Doubles: positions and teamwork', cam: WIDE,
    blurb: 'Two players a side on the wide court. Learn the serving, receiving and net partner, and the "mine" call.',
    actors: pick('A', 'A2', 'B', 'B2'),
    init: { A: s(1.5, 12.6, 'serveSet'), A2: s(-2.2, 1.9, 'volleyReady'), B: f(-1.5, -12.6, 'ready'), B2: f(2.8, -1.8, 'ready') },
    steps: [
      { cap: 'The wide court', txt: 'In doubles, use the whole 10.97 m width. The side tramlines are IN. The service boxes are the same as singles.', dur: 0.8, hold: 2.6,
        marks: [{ t: 'zone', x0: 4.115, z0: -11.885, x1: 5.485, z1: 11.885, c: C.gold, o: 0.6 }, { t: 'zone', x0: -5.485, z0: -11.885, x1: -4.115, z1: 11.885, c: C.gold, o: 0.6 }] },
      { cap: 'Server at the back, partner at the net', txt: 'The server stands behind the baseline. Their partner stands at the net, on the other side, ready to volley.', dur: 0.9, hold: 2.8,
        marks: [lab('Server', 1.5, 1.8, 12.6, { s: 0.5 }), lab('Net partner', -2.2, 2.0, 1.9, { s: 0.5 })] },
      { cap: 'Receiver and partner', txt: 'The receiver stands diagonally opposite, back near the baseline. Their partner often stands near the service line, ready to hit a volley.', dur: 0.9, hold: 2.8,
        marks: [lab('Receiver', -1.5, 1.8, -12.6, { s: 0.5 }), lab('Partner', 2.8, 2.0, -1.8, { s: 0.5 })] },
      { cap: 'Up and back, or both up', txt: 'Two ways to stand: one up and one back, or both near the net. Both-up is the strongest position when both can volley.', dur: 0.9, hold: 2.8, A: s(1.5, 2.6, 'volleyReady'), A2: s(-2.2, 2.0, 'volleyReady'),
        marks: [lab('Both up: strong', 0, 1.8, 2.4, { s: 0.6 })] },
      { cap: 'Talk to your partner', txt: 'Call "mine" or "yours" for balls in the middle. The player with the forehand usually takes the ball in the middle.', dur: 0.8, hold: 2.8, A: s(1.5, 2.6, 'handUp'), A2: s(-2.2, 2.0, 'ready'), marks: [lab('"Mine!"', 1.5, 2.2, 2.6, { s: 0.6, bg: 'rgba(31,166,160,.9)' })], cam: { at: [0, 0.8, 2.2], d: 12, az: 0, el: 30 } },
    ],
  },

  // ------------------------------------------------------------------ SCORING
  {
    id: 'scoring', title: 'Scoring: love, 15, 30, 40', cam: { at: [0, 0, 3], d: 34, az: 0, el: 55 },
    blurb: 'Points go love, 15, 30, 40, then game. At 40-all it is deuce. Win by two points. Games make sets.',
    actors: pick('A', 'B'),
    init: { A: s(1.2, 12.0, 'serveSet'), B: f(-1.5, -12.0, 'ready') },
    steps: [
      { cap: 'Points in a game', txt: 'The first point is "15", then "30", then "40". Zero is called "love". The server\'s score is always called first.', dur: 0.8, hold: 3.2,
        marks: [lab('0 - 0: "Love all"', 0, 1.6, 0, { s: 0.8 }), lab('Server: 15 - 0', 0, 2.4, 0, { s: 0.6 })] },
      { cap: 'Win the game', txt: 'Win 4 points to win a game, as long as you lead by 2. For example 40-15 then a point is game.', dur: 0.8, hold: 3,
        marks: [lab('40 - 15, then a point: GAME', 0, 1.6, 0, { s: 0.7 })] },
      { cap: 'Deuce and advantage', txt: 'At 40-40 it is "deuce". Win one point and you have the "advantage". Win the next to win the game. Lose it, and it is deuce again.', dur: 0.8, hold: 3.4,
        marks: [lab('40 - 40: DEUCE', 0, 1.6, 0, { s: 0.8 }), lab('Win next point: advantage', 0, 2.5, 0, { s: 0.6 })] },
      { cap: 'Games make a set', txt: 'The first to win 6 games, with a lead of 2, wins the set (6-4, or 7-5). At 6-6, play a tie-break.', dur: 0.8, hold: 3.4,
        marks: [lab('First to 6 games, lead by 2', 0, 1.6, 0, { s: 0.7 })] },
      { cap: 'Tie-break to 7', txt: 'In a tie-break you count 1, 2, 3 ... The first to 7 points, leading by 2, wins the set. Players change ends after every 6 points.', dur: 0.8, hold: 3.4,
        marks: [lab('Tie-break: first to 7, lead by 2', 0, 1.6, 0, { s: 0.7 })] },
      { cap: 'Kids\' mini-court scoring', txt: 'Kid format, not the official rule: on red and orange courts, count 1, 2, 3, 4 and first to 4 wins the game, or play a race to 7. Easy for beginners.', dur: 0.8, hold: 3.6,
        marks: [lab('Kids: count 1, 2, 3, 4', 0, 1.6, 0, { s: 0.7, bg: 'rgba(200,64,43,.9)' })] },
    ],
  },

  // ------------------------------------------------------------------ SERVE BOXES, FAULTS, LET
  {
    id: 'serveboxes', title: 'Serve boxes, faults and lets', cam: { at: [0, 0, 3.5], d: 34, az: 0, el: 54 },
    blurb: 'Serve from the right first, then alternate. Two chances. A serve that clips the net and lands in is a let: serve again.',
    actors: pick('A', 'B'),
    init: { A: s(1.2, 12.4, 'serveSet'), B: f(-1.5, -12.0, 'ready') },
    steps: [
      { cap: 'First serve: the right side', txt: 'Start each game on the right (the "deuce" court). Serve diagonally to the box across the net. Then alternate sides each point.', dur: 0.8, hold: 2.6,
        marks: [{ t: 'zone', x0: -4.115, z0: -6.4, x1: 0, z1: 0, c: C.good, o: 0.4, label: 'Land here', ls: 0.6 }, { t: 'arrow', pts: [[1.2, 11.6], [-2, -3]], c: C.gold, w: 0.12 }],
        ball: { from: [1.2, 2.2, 11.6], to: [-1.0, 0.07, -9], bounce: [-2.0, -4.0], apex: 0.5, apex2: 0.8, len: 2.4 } },
      { cap: 'Second point: the left side', txt: 'After the first point, serve from the left (the "ad" court) into the opposite box. Right, left, right, left through the game.', dur: 0.8, hold: 2.6, A: s(-1.2, 12.4, 'serveSet'), B: f(1.5, -12.0, 'ready'),
        marks: [{ t: 'zone', x0: 0, z0: -6.4, x1: 4.115, z1: 0, c: C.good, o: 0.4, label: 'Land here', ls: 0.6 }],
        ball: { from: [-1.2, 2.2, 11.6], to: [1.0, 0.07, -9], bounce: [2.0, -4.0], apex: 0.5, apex2: 0.8, len: 2.4 } },
      { cap: 'Fault: serve lands out', txt: 'A serve that lands outside the box is a fault. You get a second serve. Two faults in a row is a double fault, and you lose the point.', dur: 0.8, hold: 2.6, A: s(1.2, 12.4, 'serveSet'), B: f(-1.5, -12.0, 'ready'),
        marks: [lab('Fault', -1.5, 1.2, -7.3, { s: 0.7, bg: 'rgba(200,64,43,.9)' })],
        ball: { from: [1.2, 2.2, 11.6], to: [-1.8, 0.07, -9.5], bounce: [-1.8, -7.0], apex: 0.5, apex2: 0.8, len: 2.4 } },
      { cap: 'Fault: foot on the line', txt: 'A foot fault: touching the baseline or going into the court with your feet before you hit the ball is a fault.', dur: 0.8, hold: 2.8, A: s(1.2, 11.7, 'serveContact'), cam: { at: [1.2, 0.5, 11.9], d: 7, az: 60, el: 20 },
        marks: [lab('Foot fault', 1.2, 2.4, 11.9, { s: 0.45, bg: 'rgba(200,64,43,.9)' })] },
      { cap: 'Let: touches the net and lands in', txt: 'If the serve clips the net and still lands in the correct box, it is a "let". Replay that serve; it does not count as a fault.', dur: 0.8, hold: 3, A: s(1.2, 12.4, 'serveSet'), cam: { at: [0, 0.6, 2], d: 20, az: 20, el: 24 },
        marks: [lab('Let: serve again', 0, 1.5, 0, { s: 0.7, bg: 'rgba(31,160,74,.9)' })],
        ball: { from: [1.2, 2.2, 11.6], to: [-1.0, 0.07, -9], bounce: [-2.0, -4.0], apex: 0.35, apex2: 0.8, len: 2.4 } },
    ],
  },

  // ------------------------------------------------------------------ LINES AND MANNERS
  {
    id: 'lines', title: 'In or out? Calls and manners', cam: { at: [3, 0.5, -9], d: 14, az: 30, el: 24 },
    blurb: 'A ball touching any part of a line is IN. Call lines honestly, and give your opponent the doubt.',
    actors: pick('A', 'B'),
    init: { A: s(1.0, 12.4, 'ready'), B: f(2.5, -12.0, 'ready') },
    steps: [
      { cap: 'On the line is IN', txt: 'If any part of the ball touches a line, even a little, it is in.', dur: 0.8, hold: 2.8,
        marks: [lab('On the line: IN', 4.115, 0.8, -8.0, { s: 0.6, bg: 'rgba(31,160,74,.9)' })],
        ball: { from: [1.5, 2.5, 3.0], to: [4.8, 0.07, -11.0], bounce: [4.115, -8.0], apex: 2.0, apex2: 0.9, len: 2.2 } },
      { cap: 'A ball that is out', txt: 'A ball that bounces fully outside the line is out. Call "out" loudly and clearly, and show with your hand.', dur: 0.8, hold: 2.8, A: s(1.0, 12.4, 'handUp'),
        marks: [lab('Out', 4.8, 0.8, -8.0, { s: 0.6, bg: 'rgba(200,64,43,.9)' })],
        ball: { from: [1.5, 2.5, 3.0], to: [5.6, 0.07, -11.0], bounce: [4.5, -8.0], apex: 2.0, apex2: 0.9, len: 2.2 } },
      { cap: 'Not sure? It is good', txt: 'If you did not see it clearly, the ball is good. Never call a ball out if you are not sure. This is the rule of fair play.', dur: 0.8, hold: 3, A: s(1.0, 12.4, 'ready'), marks: [lab('Not sure? Play on', 0, 1.5, 3, { s: 0.6 })] },
      { cap: 'Call the score', txt: 'The server calls the score out loud before each serve, server\'s score first. Players decide close calls on their own side of the net.', dur: 0.8, hold: 3, A: s(1.0, 12.4, 'serveSet'), marks: [lab('"15 - 30"', 1.0, 2.8, 12.4, { s: 0.6 })] },
      { cap: 'Respect and handshake', txt: 'At the end, meet at the net and shake hands. Say "good match", win or lose. Return stray balls politely, and never interrupt another court.', dur: 0.9, hold: 3.2, cam: { at: [0, 0.9, 0], d: 9, az: 0, el: 10 },
        A: s(0.9, 0.6, 'handshake'), B: f(-0.2, -0.6, 'handshake') },
    ],
  },

  // ------------------------------------------------------------------ WARM-UP
  {
    id: 'warmup', feetColours: true, title: 'Warm-up moves', cam: { at: [0, 0.8, 6], d: 4.8, az: 150, el: 10 },   // from the front: knees, arms and lunges show
    blurb: 'Each move at real speed, then slowly, then together with a counter. Before every session.',
    actors: { A: noR(ACT.A) },
    init: { A: s(0, 6, 'stand') },
    // `move` names a repeating move in moves.js. Tap "Keep repeating" on the picture to stay on one move.
    steps: [
      { cap: 'Easy jog', txt: 'Start with 2 minutes of easy jogging. Swing your arms and breathe.', move: 'jog' },
      { cap: 'High knees', txt: 'Lift your knees to hip height, quickly, for 20 seconds. Stay on your toes, keep your back straight.', move: 'highKnees' },
      { cap: 'Jumping jacks', txt: 'Jump the legs out and the arms up, then back in. 20 times. Land with soft knees.', move: 'jacks' },
      { cap: 'Side shuffles', txt: 'Three steps to the right, three steps back. Going right: RIGHT foot steps out, LEFT foot closes up. Going left: LEFT foot steps out, RIGHT foot closes up. Stay low and never cross your feet.', move: 'sideShuffle' },
      { cap: 'Arm circles', txt: 'Big slow circles forwards, then backwards. Warm up the shoulders and arms.', move: 'armCircles' },
      { cap: 'Lunges', txt: 'Step 1: a big step forward. Step 2: bend both knees low. Step 3: push back up, then the other leg. Knee over the ankle, back straight.', move: 'lunges' },
      { cap: 'Twist', txt: 'Arms out, twist gently left and right to warm the middle. Your hips stay still.', move: 'twists' },
      { cap: 'After play: front of the thigh', txt: 'After the session, hold each stretch for 20 seconds. No bouncing and no pain.', move: 'quad' },
      { cap: 'After play: back of the thigh', txt: 'One heel in front, leg straight, toes up. Bow forward with a long back. 20 seconds each leg.', move: 'hamstring' },
      { cap: 'After play: shoulder', txt: 'One arm straight across your chest, hug it in with the other. 20 seconds each side.', move: 'shoulder' },
    ],
  },

  // ------------------------------------------------------------------ FEED
  {
    id: 'feed', title: 'Feeding balls (parent)', cam: { at: [0, 0.9, 0], d: 16, az: 70, el: 14 }, mini: 'red', ballColor: '#ff6a4a',
    blurb: 'The parent feeds a soft ball so it bounces once, near the same place every time. Slow and kind.',
    actors: { A: ACT.A, P: noR(ACT.P) },
    init: { A: s(1.2, 5.9, 'ready'), P: f(-0.5, -3.4, 'feed'), ball: [-0.9, 1.1, -3.9] },
    steps: [
      { cap: 'Stand a few steps from the net', txt: 'Stand near the net on the other side, with a bucket of balls beside you. Your child waits at the baseline.', dur: 0.8, hold: 2.2 },
      { cap: 'Underarm toss', txt: 'Hold a ball low. Swing your arm back and toss it gently so it bounces about two big steps in front of your child.', dur: 0.8, hold: 0.4, P: f(-0.5, -3.4, 'feedToss'),
        ball: { from: 'P.hand', to: [1.2, 1.0, 5.2], bounce: [1.2, 3.4], apex: 1.6, len: 2.6, trail: '#ffffff' } },
      { cap: 'Same spot, same height', txt: 'The aim is a bounce in the same place every time. A child can only learn if the ball comes in the same way.', dur: 0.8, hold: 2.4, P: f(-0.5, -3.4, 'feed'), marks: [{ t: 'disc', x: 1.2, z: 3.4, r: 0.4, c: C.gold, label: 'Bounce here', ls: 0.45 }] },
      { cap: 'Feed to the forehand, then the backhand', txt: 'First 10 to the forehand side, then 10 to the backhand. Count the good hits out loud.', dur: 0.8, hold: 2.4, A: s(-0.4, 5.9, 'bhTurn'), P: f(0.3, -3.4, 'feedToss'),
        ball: { from: 'P.hand', to: [-0.9, 1.0, 5.2], bounce: [-0.7, 3.4], apex: 1.6, len: 2.6, trail: '#ffffff' } },
      { cap: 'Safe and tidy', txt: 'Keep the extra balls out of the playing area and pick up stray balls between rounds, so no one slips.', dur: 0.8, hold: 2.4, A: s(0.4, 5.9, 'ready'), marks: [lab('Pick up the balls', -4.2, 0.9, 3.0, { s: 0.5 })] },
    ],
  },

  // ------------------------------------------------------------------ SMALL SPACE
  {
    id: 'space', title: 'Small space and wall rally', cam: { at: [0, 0, 1.5], d: 22, az: 0, el: 55 }, ballColor: '#ff6a4a',
    blurb: 'No full court? Use tape for a mini court, a low rope as a net, or a wall. Soft balls keep windows safe.',
    actors: { A: ACT.A, P: noR(ACT.P) },
    init: { A: s(0.8, 5.0, 'ready'), P: f(-0.6, -4.0, 'feed') },
    steps: [
      { cap: 'Tape a mini court', txt: 'Use masking tape or chalk to mark a court about 9 m long and 4.4 m wide. A rope between two chairs or a long bench is a net, about 0.8 m high for ages 6 to 8.', dur: 0.8, hold: 3.2,
        marks: [{ t: 'zone', x0: -2.2, z0: -4.5, x1: 2.2, z1: 4.5, c: C.gold, o: 0.3, label: 'Mini court', ls: 0.7 }, { t: 'arrow', pts: [[-2.8, 4.5], [-2.8, -4.5]], c: C.blue, label: '9 m', ly: 0.5 }] },
      { cap: 'Use a foam or red ball', txt: 'In an apartment area or car park, use a soft foam or low-bounce red ball. Keep away from cars, windows and plants.', dur: 0.8, hold: 2.8, ballColor: '#ff6a4a',
        marks: [lab('Soft ball only', 0, 1.6, 0, { s: 0.6 })] },
      { cap: 'Wall rally', txt: 'Mark a line on a wall about 0.9 m high, and stand about 3 m away. Hit the ball against the wall above the line, let it bounce once, and hit it back.', dur: 0.9, hold: 3.2, cam: { at: [0, 1.0, 8.5], d: 8, az: 155, el: 12 }, A: f(0, 7.0, 'fhContact'), P: f(-2.6, 7.6, 'stand'),
        marks: [{ t: 'wall', x0: -3, x1: 3, z: 10, h: 2.5 }, lab('Hit above the green line', 0, 2.3, 9.8, { s: 0.45 }), { t: 'disc', x: 0, z: 7, r: 0.6, c: C.gold, label: 'Stand 3 m back', ls: 0.4 }],
        ball: { from: 'A.racket', to: [-0.3, 1.3, 9.85], apex: 0.3, len: 1.0, trail: '#ffffff' } },
      { cap: 'Safety first', txt: 'Check there is nobody behind you. Wear grippy shoes. Stop if the floor is wet or sandy. Never play near a road.', dur: 0.8, hold: 3, cam: { at: [0, 0, 1.5], d: 22, az: 0, el: 55 }, A: s(0.8, 5.0, 'ready'), P: f(-0.6, -4.0, 'handUp'),
        marks: [lab('Check the space first', 0, 1.6, 0, { s: 0.6 })] },
    ],
  },
];

export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
