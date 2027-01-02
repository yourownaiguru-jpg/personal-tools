// 3D lessons. A lesson is a list of steps. Every step has a caption (cap), plain words (txt), a camera, the body pose and, when it plays
// something, a pattern (built with pat() below): the SAME grid gives the strokes of the animation, the sound, the beat lights and the
// notation strip, so what you see, hear and read always agree.
// World (metres): the child sits at the origin and faces -z (towards the kit); +x is the child's right. See layout.js.
// A = the child (right-handed; a left-handed child mirrors everything). P = the parent.

const A_CFG = { label: 'You', shirt: '#e0573d', shorts: '#243b53', hair: '#2b1d14', band: '#ffffff', stick: '#d9b27c', rl: true };
const P_CFG = { label: 'Parent', shirt: '#2f6f4f', shorts: '#3b3b3b', hair: '#3a2a1c', skin: '#d99d6d', scale: 1.2, bare: true, sticks: false, play: false, labelBg: 'rgba(47,111,79,.9)' };
const P_STAND = { x: 1.15, z: 0.35, face: 62 };

// ---------------------------------------------------------------------------------------------------------------------------------
// pat(): a grid of strokes -> events + notation.
//   o:    { bpm, sub (columns per beat: 1 quarter, 2 eighths, 4 sixteenths, 3 triplets), bars, beats }
//   rows: [{ v: voice, p: 'x-x-' (x normal, X accent, g ghost/soft, o medium-soft, - rest), limb, limbs: 'RLRL' (one letter per stroke), h: arch heights }]
const VEL = { x: 0.7, X: 1.0, g: 0.3, o: 0.5, p: 0.3, m: 0.6, f: 0.95 };
const LABEL = { hc: 'Hi-hat', ho: 'Open hat', hp: 'Hat foot', sn: 'Snare', kd: 'Kick', t1: 'Tom 1', t2: 'Tom 2', ft: 'Floor tom', cr: 'Crash', rd: 'Ride' };
const FOOT = { kd: 'RF', hp: 'LF' };
const HAND = { sn: 'L', hc: 'R', ho: 'R', t1: 'R', t2: 'R', ft: 'R', cr: 'R', rd: 'R' };
const COUNTS = { 1: ['1', '2', '3', '4'], 2: ['1', '&'], 3: ['1', 'trip', 'let'], 4: ['1', 'e', '&', 'a'] };
export function pat(o, rows) {
  const sub = o.sub ?? 2, bars = o.bars ?? 1, beats = o.beats ?? 4, bpm = o.bpm;
  const cols = sub * beats * bars, beat = 60 / bpm;
  const ev = [], nrows = [];
  for (const r of rows) {
    const src = r.p.replace(/ /g, '');
    let n = 0;
    const cells = [];
    for (let c = 0; c < cols; c++) {
      const ch = src[c % src.length];
      const on = ch !== '-' && ch !== '.';
      let limb = r.limb || FOOT[r.v] || HAND[r.v] || 'R';
      if (on && r.limbs) limb = r.limbs[n % r.limbs.length];
      if (on) {
        const e = { t: (c * beat) / sub, v: r.v, limb, vel: (VEL[ch] ?? 0.7) * (r.vel ?? 1) };
        if (r.h) e.h = r.h[n % r.h.length];
        ev.push(e); n++;
      }
      cells.push({ c: on ? ch : '', l: on ? limb : '' });
    }
    nrows.push({ v: r.v, label: r.label || LABEL[r.v] || r.v, cells, show: r.show || (r.limbs ? 'limb' : 'dot') });
  }
  const cw = COUNTS[sub] || COUNTS[2];
  const count = [];
  for (let b = 0; b < beats * bars; b++) for (let k = 0; k < sub; k++) count.push(k === 0 ? String((b % beats) + 1) : cw[k % cw.length]);
  return { play: { bpm, bars, beats, ev }, notate: { bpm, sub, beats, bars, rows: nrows, count } };
}

const lap = [[0, 'lapR', 'R'], [0, 'lapL', 'L']];
const tag = (voice, text, extra = {}) => ({ t: 'tag', voice, text, ...extra });
const ARROW = '#ff5a36', GOOD = '#1fa64a', WARN = '#ff5a36', GOLD = '#ffd23f';
const seat = { A: { pose: 'sit' } };
const WARMCAM = { at: [0, 0.85, 0.55], d: 2.4, az: 140, el: 10 };

export const LESSONS = [
  // ============================================================================================================== 1 THE KIT
  { id: 'kit', title: 'Meet the kit', blurb: 'Every drum and cymbal, its name, and its sound.', cam: 'kit', actors: { A: A_CFG }, init: { A: { pose: 'sitTall' } }, pre: lap,
    steps: [
      { cap: 'Your drum kit', txt: 'A kit is a family of drums and cymbals around one seat (the throne). Everything is within arm\'s and leg\'s reach.', cam: 'kit', A: { pose: 'sitTall' },
        marks: [tag('kd', undefined, { dy: 0.3, dz: 0.2 }), tag('sn', undefined, { dy: 0.1 }), tag('hc', undefined, { dy: 0.12 }), tag('t1', undefined, { dy: 0.12, dx: -0.04 }), tag('t2', undefined, { dy: 0.12, dx: 0.06 }), tag('ft', undefined, { dy: 0.12 }), tag('cr', undefined, { dy: 0.12 }), tag('rd', undefined, { dy: 0.12 }), { t: 'label', text: 'Throne (stool)', x: 0, y: 0.18, z: 0.0, bg: 'rgba(60,60,70,.9)' }], hold: 2.4 },
      { cap: 'Snare drum: the crisp one', txt: 'It sits between your knees. Wires under the drum make the crack. Your left hand plays it most of the time.', cam: 'hands', hi: ['sn'], A: { pose: 'sit' },
        ...pat({ bpm: 60, sub: 1, bars: 1 }, [{ v: 'sn', p: 'xxxx', limbs: 'LRLR' }]) },
      { cap: 'Bass drum (the kick): the deep boom', txt: 'You play it with your RIGHT FOOT on the pedal. A soft beater hits the front head.', cam: 'feet', hi: ['kd'], A: { pose: 'sit' },
        ...pat({ bpm: 66, sub: 1, bars: 1 }, [{ v: 'kd', p: 'xxxx' }]) },
      { cap: 'Hi-hat: two cymbals that click', txt: 'Two small cymbals on a stand. The right hand plays on top. The LEFT foot works the pedal: foot down, cymbals close and go "chick".', cam: 'hat', hi: ['hc'], A: { pose: 'sitReach' },
        ...pat({ bpm: 66, sub: 1, bars: 1 }, [{ v: 'hc', p: 'xxxx' }, { v: 'hp', p: '-x-x' }]) },
      { cap: 'Toms: three pitches', txt: 'Two small toms on the bass drum and one big floor tom. Smaller drum = higher sound. Listen: high, middle, low.', cam: 'hands', hi: ['t1', 't2', 'ft'], A: { pose: 'sitReach' },
        ...pat({ bpm: 66, sub: 1, bars: 1 }, [{ v: 't1', p: 'x---', limb: 'R' }, { v: 't2', p: '-x--', limb: 'R' }, { v: 'ft', p: '--x-', limb: 'R' }, { v: 'sn', p: '---x', limb: 'L' }]) },
      { cap: 'Cymbals: crash and ride', txt: 'The crash is a loud splash to start a new part. The ride is bigger and plays a steady ringing beat.', cam: 'kit', hi: ['cr', 'rd'], A: { pose: 'sitReach' },
        ...pat({ bpm: 60, sub: 1, bars: 2 }, [{ v: 'cr', p: 'x-------' }, { v: 'rd', p: '----xxxx' }]) },
    ] },

  // ============================================================================================================== 2 THRONE AND POSTURE
  { id: 'throne', title: 'Sit right: throne height and posture', blurb: 'Hips, knees, back and feet: what good sitting looks like.', cam: 'side', actors: { A: A_CFG }, init: { A: { pose: 'sit' } }, pre: lap,
    steps: [
      { cap: 'The throne: hips a little higher than the knees', txt: 'Sit near the front edge. Thighs slope gently down to the knees, about like sitting on a normal chair or a little higher. Knees open about as wide as your hips.', cam: 'stool', A: { pose: 'sit' }, hold: 3,
        marks: [{ t: 'label', text: 'Hips slightly higher than knees', x: 0.0, y: 0.7, z: 0.35, s: 0.1 }, { t: 'label', text: 'Back tall, a little forward', x: 0.0, y: 1.2, z: 0.35, s: 0.1 }, { t: 'label', text: 'Feet on the pedals, heels down', x: 0.0, y: 0.18, z: -0.1, s: 0.1 }] },
      { cap: 'Too low: knees above hips', txt: 'Raise the throne. When the knees are higher than the hips the back rounds, the legs tire and the thighs bump the snare.', cam: 'stool', A: { pose: 'sitLow' }, hold: 2.4,
        marks: [{ t: 'label', text: 'Too low', x: 0.0, y: 0.9, z: 0.35, bg: 'rgba(190,50,30,.92)' }] },
      { cap: 'Too high: legs stretched', txt: 'Lower it. If the legs are nearly straight the toes stretch for the pedals, the back arches and the feet cannot stay relaxed.', cam: 'stool', A: { pose: 'sitHigh' }, hold: 2.4,
        marks: [{ t: 'label', text: 'Too high', x: 0.0, y: 1.1, z: 0.35, bg: 'rgba(190,50,30,.92)' }] },
      { cap: 'Do not slouch', txt: 'A rounded back and a dropped head tire the neck and the arms. Sit up, look ahead at the snare, and keep the shoulders loose and low.', cam: 'stool', A: { pose: 'slouch' }, hold: 2.4,
        marks: [{ t: 'label', text: 'Rounded back, head down', x: 0.0, y: 1.0, z: 0.35, bg: 'rgba(190,50,30,.92)' }] },
      { cap: 'Just right: tall and relaxed', txt: 'Back long, shoulders soft, head up, elbows a little away from the body. Parent check: can your child breathe deeply and wriggle the toes? Then it is comfortable.', cam: 'parent', A: { pose: 'sit' }, hold: 3,
        marks: [{ t: 'label', text: 'Good posture', x: 0.0, y: 1.25, z: 0.2, bg: 'rgba(31,140,70,.92)' }] },
      { cap: 'Top view: the kit within reach', txt: 'From above: the snare is between the knees, the kick pedal under the right foot, the hi-hat pedal under the left. If your child must stretch, move the kit closer, not the child.', cam: 'top', A: { pose: 'sit' }, hold: 3,
        marks: [{ t: 'disc', x: 0.12, z: -0.36, r: 0.07, c: '#2474e5', text: 'R: right foot, kick', s: 0.07, dy: 0.1 }, { t: 'disc', x: -0.13, z: -0.36, r: 0.07, c: '#ff8a1f', text: 'L: left foot, hi-hat', s: 0.07, dy: 0.1 }] },
    ] },

  // ============================================================================================================== 3 GRIP
  { id: 'grip', kit: 'snare', title: 'The stick grip (matched grip)', blurb: 'Fulcrum, fingers 1 to 5, palms and the V.', cam: 'handsR', actors: { A: A_CFG }, init: { A: { pose: 'sit' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    steps: [
      { cap: 'Find the balance point', txt: 'Hold the stick and find where it balances: about a third of the way up from the thick end (the butt). This is where you hold it. We call it the fulcrum.', cam: { at: [0.21, 0.665, -0.32], d: 0.62, az: 180, el: 30 }, A: { pose: 'sit' }, fingers: 'R', hold: 3,
        marks: [{ t: 'label', text: 'Fulcrum: hold here', x: 0.27, y: 0.755, z: -0.3, s: 0.034, bg: 'rgba(31,140,70,.95)' }, { t: 'label', text: 'Tip', x: 0.035, y: 0.705, z: -0.43, s: 0.034 }, { t: 'label', text: 'Butt', x: 0.385, y: 0.69, z: -0.2, s: 0.034 }] },
      { cap: 'Pinch: finger 1 (thumb) and finger 2 (index)', txt: 'Pinch the stick between the PAD of the thumb (1) and the side of the first joint of the index finger (2). Like holding a small bird: firm enough that it stays, soft enough that it can breathe.', cam: 'handsR', A: { pose: 'sit' }, fingers: 'R', hold: 3.2,
        marks: [{ t: 'label', text: '1 + 2 pinch = the pivot', x: 0.255, y: 0.752, z: -0.3, s: 0.021, bg: 'rgba(31,140,70,.95)' }] },
      { cap: 'Fingers 3, 4, 5 wrap around loosely', txt: 'The middle, ring and little fingers curl around the stick, touching it but not squeezing. They help catch the stick as it bounces. Keep a little stick (about 2 cm) behind the hand.', cam: 'handsIn', A: { pose: 'sit' }, fingers: 'R', hold: 3.2,
        marks: [{ t: 'label', text: 'Loose curl, no squeeze', x: 0.26, y: 0.745, z: -0.3, s: 0.021, bg: 'rgba(31,140,70,.95)' }] },
      { cap: 'Both hands the same: palms down', txt: 'The left hand holds its stick exactly the same way (matched grip). Palms face down, or turned just a little, with the thumbs on the side. Wrists level, not bent up or down.', cam: 'handsTop', A: { pose: 'sit' }, fingers: 'RL', hold: 3.2 },
      { cap: 'Sticks make a V', txt: 'Seen from above, the two sticks form a V over the snare, about a right angle (90 degrees). The tips come close together near the middle of the drum. Elbows hang relaxed, a little away from the body.', cam: 'handsTop', A: { pose: 'sit' }, hold: 3.2,
        marks: [{ t: 'label', text: 'V shape, tips near the middle', x: 0, y: 0.7, z: -0.54, s: 0.05 }] },
      { cap: 'Test it: tap and feel the bounce', txt: 'Let each stick fall and bounce back by itself. If the stick jumps out of the hand, the grip is too loose. If the hand feels tight or hurts, it is too tight.', cam: 'both2', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 70, sub: 1, bars: 2 }, [{ v: 'sn', p: 'xxxxxxxx', limbs: 'RLRLRLRL', vel: 0.8, label: 'Snare' }]) },
    ] },

  // ============================================================================================================== 4 THE STROKE
  { id: 'stroke', kit: 'snare', title: 'One good stroke: up, down, rebound', blurb: 'Let the stick bounce. Wrist first, then fingers.', cam: 'handsR', actors: { A: A_CFG }, init: { A: { pose: 'sit' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    steps: [
      { cap: 'Start: tip just above the drum', txt: 'Hold the stick a finger-width above the head. The wrist is level and relaxed, the elbow loose.', cam: 'strokeR', A: { pose: 'sit' }, hold: 2, hi: ['sn'] },
      { cap: 'Up: lift with the wrist', txt: 'The wrist cocks up and the tip rises. The arm hardly moves. Small strokes come from the wrist, big ones add the forearm. Watch the back fingers open a little.', cam: 'strokeR', A: { pose: 'sit' }, hi: ['sn'],
        marks: [{ t: 'arrow', a: [0.04, 0.63, -0.40], b: [0.04, 0.76, -0.40], c: GOOD, text: 'UP', s: 0.036, dx: 0.1 }],
        ...pat({ bpm: 40, sub: 1, bars: 1 }, [{ v: 'sn', p: 'x---', limb: 'R', vel: 0.7, h: [0.12] }]) },
      { cap: 'Down: let the stick fall', txt: 'Do not push or hit hard. Let the tip fall to the head and throw the stroke from the wrist. Think "bounce a ball", not "hammer a nail".', cam: 'strokeR', A: { pose: 'sit' }, hi: ['sn'],
        marks: [{ t: 'arrow', a: [0.04, 0.76, -0.40], b: [0.04, 0.63, -0.40], c: ARROW, text: 'DOWN', s: 0.036, dx: 0.1 }],
        ...pat({ bpm: 40, sub: 1, bars: 1 }, [{ v: 'sn', p: 'xxxx', limb: 'R', vel: 0.7, h: [0.12] }]) },
      { cap: 'Rebound: let it bounce back up', txt: 'After the tip touches the drum, the stick springs back by itself. Do not press into the head or the sound goes dead. Fingers 3, 4, 5 are loose: see them open as the tip rises and close as it falls.', cam: { at: [0.24, 0.68, -0.31], d: 0.46, az: 176, el: 12 }, A: { pose: 'sit' }, hi: ['sn'],
        marks: [{ t: 'label', text: 'Bounce, do not press', x: 0.22, y: 0.79, z: -0.32, s: 0.03, bg: 'rgba(31,140,70,.95)' }],
        ...pat({ bpm: 90, sub: 1, bars: 2 }, [{ v: 'sn', p: 'xxxxxxxx', limb: 'R', vel: 0.65, h: [0.07] }]) },
      { cap: 'Now the left hand: the same stroke', txt: 'Do the same with the left hand. Both strokes should look and sound alike. Watch the tip rise and fall about the same height every time.', cam: 'both2', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 80, sub: 1, bars: 2 }, [{ v: 'sn', p: 'xxxxxxxx', limbs: 'RRRRLLLL', vel: 0.7, h: [0.09] }]) },
    ] },

  // ============================================================================================================== 5 SINGLE STROKE
  { id: 'single', kit: 'snare', title: 'Single strokes: R L R L', blurb: 'Alternate hands, same height, same sound.', cam: 'both2', actors: { A: A_CFG }, init: { A: { pose: 'sit' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    steps: [
      { cap: 'Slow: one hand at a time', txt: 'R, L, R, L. Say the letters aloud. At first slower than you think; a steady beat matters more than speed.', cam: 'both2', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 60, sub: 1, bars: 2 }, [{ v: 'sn', p: 'xxxx', limbs: 'RLRL', vel: 0.7 }]) },
      { cap: 'Eighth notes: two strokes per beat', txt: 'Count "1 and 2 and 3 and 4 and". One stroke on each number and each "and". Keep both sticks at the same height.', cam: 'both2', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 70, sub: 2, bars: 2 }, [{ v: 'sn', p: 'xxxxxxxx', limbs: 'RL', vel: 0.7 }]) },
      { cap: 'Top view: tips land in the same two spots', txt: 'From above you can see each stick land near the middle of the head, right and left of the centre, again and again.', cam: 'handsTop', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 76, sub: 2, bars: 2 }, [{ v: 'sn', p: 'xxxxxxxx', limbs: 'RL', vel: 0.7 }]) },
      { cap: 'Accent the beat', txt: 'Make the first stroke of each beat a little louder (a higher lift) and the others softer. This is how music gets its pulse.', cam: 'both2', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 76, sub: 2, bars: 2 }, [{ v: 'sn', p: 'XoXoXoXo', limbs: 'RL' }]) },
    ] },

  // ============================================================================================================== 6 DOUBLE STROKE
  { id: 'double', kit: 'snare', title: 'Double strokes: RR LL', blurb: 'Two bounces from each hand.', cam: 'both2', actors: { A: A_CFG }, init: { A: { pose: 'sit' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    steps: [
      { cap: 'Two for each hand', txt: 'R R L L. The first stroke is a normal one. The second one is a bounce: relax the back fingers and let the stick spring back.', cam: 'both2', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 56, sub: 2, bars: 2 }, [{ v: 'sn', p: 'xxxxxxxx', limbs: 'RRLL', vel: 0.7, h: [0.08, 0.04] }]) },
      { cap: 'Even and quiet', txt: 'The two strokes of a pair should sound the same. If the second is weaker, give the fingers a tiny squeeze at the end of the first stroke.', cam: 'strokeR', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 60, sub: 2, bars: 2 }, [{ v: 'sn', p: 'xxxxxxxx', limbs: 'RRLL', vel: 0.65, h: [0.07, 0.04] }]) },
      { cap: 'Faster, still relaxed', txt: 'Only speed up when it sounds even. A tense hand cannot go fast; a relaxed one can.', cam: 'both2', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 72, sub: 2, bars: 2 }, [{ v: 'sn', p: 'xxxxxxxx', limbs: 'RRLL', vel: 0.65, h: [0.06, 0.035] }]) },
    ] },

  // ============================================================================================================== 7 PARADIDDLE
  { id: 'para', kit: 'snare', title: 'Paradiddle: R L R R, L R L L', blurb: 'The first sticking pattern that mixes singles and doubles.', cam: 'both2', actors: { A: A_CFG }, init: { A: { pose: 'sit' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    steps: [
      { cap: 'Say it: pa-ra-did-dle', txt: 'The word has four syllables, one per stroke. The sticking is R L R R then L R L L: the two hands swap who starts.', cam: 'both2', A: { pose: 'sit' }, hi: ['sn'], hold: 1.5 },
      { cap: 'Slowly, eighth notes', txt: 'Play it slowly. The 3rd and 4th strokes use the same hand (R R or L L): the second one is soft, and the other hand starts the next group.', cam: 'both2', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 58, sub: 2, bars: 2 }, [{ v: 'sn', p: 'xxxxxxxx', limbs: 'RLRRLRLL', vel: 0.7, h: [0.1, 0.1, 0.1, 0.05, 0.1, 0.1, 0.1, 0.05] }]) },
      { cap: 'Sixteenth notes', txt: 'Four strokes to each beat: the paradiddle is exactly one beat. Count "1 e and a" and say R L R R / L R L L as you play.', cam: 'both2', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 62, sub: 4, bars: 2 }, [{ v: 'sn', p: 'xxxxxxxx', limbs: 'RLRRLRLL', vel: 0.65, h: [0.08, 0.08, 0.08, 0.04, 0.08, 0.08, 0.08, 0.04] }]) },
    ] },

  // ============================================================================================================== 8 COUNTING
  { id: 'count', title: 'Counting: 1 and 2 and, 1 e and a', blurb: 'Quarters, eighths and sixteenths.', cam: 'hands', actors: { A: A_CFG }, init: { A: { pose: 'sit' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    steps: [
      { cap: 'Quarter notes: 1 2 3 4', txt: 'A steady walk. One stroke on each number. Count out loud, and tap your foot or the kick on every number.', cam: 'hands', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 70, sub: 1, bars: 2 }, [{ v: 'sn', p: 'xxxx', limbs: 'RL', vel: 0.7 }, { v: 'kd', p: 'xxxx', vel: 0.55 }]) },
      { cap: 'Eighth notes: 1 and 2 and', txt: 'Twice as many strokes. Say the numbers on the beat and "and" in between. The beat does not speed up.', cam: 'hat', A: { pose: 'sit' }, hi: ['hc'],
        ...pat({ bpm: 70, sub: 2, bars: 2 }, [{ v: 'hc', p: 'XxXxXxXx', limb: 'R' }, { v: 'kd', p: 'x-x-x-x-', vel: 0.55 }]) },
      { cap: 'Sixteenth notes: 1 e and a', txt: 'Four strokes for each beat. Say "one-ee-and-uh, two-ee-and-uh". Slow tempo first.', cam: 'hands', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 60, sub: 4, bars: 2 }, [{ v: 'sn', p: 'Xxxx', limbs: 'RLRL', vel: 0.65 }, { v: 'kd', p: 'x---', vel: 0.55 }]) },
      { cap: 'Rests count too', txt: 'A rest is a stroke you do not play, but you still count it. Here the snare plays only on 2 and 4. Count all four numbers.', cam: 'hands', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 70, sub: 1, bars: 2 }, [{ v: 'sn', p: '-x-x', limb: 'L', vel: 0.8 }, { v: 'kd', p: 'x-x-', vel: 0.6 }]) },
    ] },

  // ============================================================================================================== 9 ROCK BEAT
  { id: 'rock', title: 'Your first rock beat', blurb: 'Hi-hat, then kick, then snare: build it in three layers.', cam: 'parent', actors: { A: A_CFG }, init: { A: { pose: 'sit' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    steps: [
      { cap: 'Layer 1: hi-hat eighths (right hand)', txt: 'Count "1 and 2 and 3 and 4 and" and play every number and every "and" on the hi-hat. Keep the stroke small and even.', cam: 'hat', A: { pose: 'sitReach' }, hi: ['hc'],
        ...pat({ bpm: 80, sub: 2, bars: 2 }, [{ v: 'hc', p: 'xxxxxxxx' }]) },
      { cap: 'Layer 2: add the kick on 1 and 3', txt: 'The right foot taps the bass drum on beat 1 and beat 3, exactly together with the hi-hat. Say "BOOM" on 1 and 3.', cam: 'parent', A: { pose: 'sitReach' }, hi: ['hc', 'kd'],
        ...pat({ bpm: 80, sub: 2, bars: 2 }, [{ v: 'hc', p: 'xxxxxxxx' }, { v: 'kd', p: 'x---x---', vel: 0.85 }]) },
      { cap: 'Layer 3: add the snare on 2 and 4', txt: 'The left hand hits the snare on beat 2 and beat 4 ("CRACK"), together with the hi-hat. That is the rock beat: BOOM-tick-CRACK-tick.', cam: 'parent', A: { pose: 'sitReach' }, hi: ['hc', 'sn', 'kd'],
        ...pat({ bpm: 80, sub: 2, bars: 2 }, [{ v: 'hc', p: 'xxxxxxxx' }, { v: 'sn', p: '--x---x-', vel: 0.9 }, { v: 'kd', p: 'x---x---', vel: 0.85 }]) },
      { cap: 'Side view: hands low, feet quiet', txt: 'Keep the hi-hat stroke low, the snare stroke a bit higher and everything relaxed. The feet tap, they do not stamp.', cam: 'side', A: { pose: 'sitReach' },
        ...pat({ bpm: 80, sub: 2, bars: 2 }, [{ v: 'hc', p: 'xxxxxxxx' }, { v: 'sn', p: '--x---x-', vel: 0.9 }, { v: 'kd', p: 'x---x---', vel: 0.85 }]) },
      { cap: 'Top view: the left hand crosses under the right', txt: 'The right hand reaches over to the hi-hat while the left hand stays on the snare. Their paths cross, so keep the right arm a little higher.', cam: 'top', A: { pose: 'sitReach' },
        ...pat({ bpm: 80, sub: 2, bars: 2 }, [{ v: 'hc', p: 'xxxxxxxx' }, { v: 'sn', p: '--x---x-', vel: 0.9 }, { v: 'kd', p: 'x---x---', vel: 0.85 }]) },
    ] },

  // ============================================================================================================== 10 FEET
  { id: 'feet', title: 'Feet: kick pedal and hi-hat pedal', blurb: 'Blue R is the right foot, orange L is the left foot.', cam: 'feet', actors: { A: A_CFG }, init: { A: { pose: 'sit' } }, pre: lap,
    steps: [
      { cap: 'Right foot: ball of the foot on the pedal', txt: 'The RIGHT foot (blue, R) plays the kick, the LEFT foot (orange, L) the hi-hat. Put the ball of the right foot (not the toes, not the heel) on the footboard. Knee about over the ankle, ankle loose.', cam: 'feet', A: { pose: 'sit' }, hold: 2.6, heel: 'down',
        marks: [{ t: 'label', text: 'RIGHT foot: kick', x: 0.17, y: 0.27, z: -0.4, s: 0.04, bg: 'rgba(30,92,190,.97)' }, { t: 'label', text: 'LEFT foot: hi-hat', x: -0.17, y: 0.27, z: -0.4, s: 0.04, bg: 'rgba(196,92,8,.97)' }, { t: 'label', text: 'Ball of the foot here', x: 0.1, y: 0.19, z: -0.52, s: 0.03, bg: 'rgba(31,140,70,.95)' }] },
      { cap: 'Right foot, heel down: the control way', txt: 'The right heel stays on the board. The foot rocks down and the beater taps the head, then comes back off it. Start here: it is the easiest way to keep a steady beat.', cam: 'feetR', A: { pose: 'sit' }, heel: 'down', hi: ['kd'],
        ...pat({ bpm: 76, sub: 1, bars: 2 }, [{ v: 'kd', p: 'xxxx', vel: 0.8 }]) },
      { cap: 'Right foot, heel up: the power way (later)', txt: 'The right heel lifts, so the whole leg swings the pedal. It makes a louder sound. Use it when the heel-down beat is easy and the knee stays relaxed.', cam: 'feetR', A: { pose: 'sit' }, heel: 'up', hi: ['kd'],
        ...pat({ bpm: 76, sub: 1, bars: 2 }, [{ v: 'kd', p: 'xxxx', vel: 0.95 }]) },
      { cap: 'Let the beater bounce back', txt: 'Do not press the pedal into the drum. A tap and release makes a clear boom; leaning on it makes a dull thud.', cam: 'feetR', A: { pose: 'sit' }, heel: 'down', hi: ['kd'],
        ...pat({ bpm: 90, sub: 1, bars: 2 }, [{ v: 'kd', p: 'xxxxxxxx', vel: 0.8 }]) },
      { cap: 'Left foot: the hi-hat pedal "chick"', txt: 'The left heel stays down and the ball of the foot presses the pedal. The cymbals clap shut with a "chick". Play it on beats 2 and 4.', cam: 'feetL', A: { pose: 'sit' }, heel: 'down', hi: ['hp'],
        ...pat({ bpm: 76, sub: 1, bars: 2 }, [{ v: 'hp', p: '-x-x', vel: 0.8 }]) },
      { cap: 'Both feet together', txt: 'Right foot (blue) on 1 and 3, left foot (orange) on 2 and 4. Walk the beat with your feet: right, left, right, left.', cam: 'feet', A: { pose: 'sit' }, heel: 'down', hi: ['kd', 'hp'],
        ...pat({ bpm: 76, sub: 1, bars: 2 }, [{ v: 'kd', p: 'x-x-', vel: 0.85 }, { v: 'hp', p: '-x-x', vel: 0.8 }]) },
    ] },

  // ============================================================================================================== 11 HI-HAT
  { id: 'hat', title: 'The hi-hat: closed, open, pedal', blurb: 'Tight and short, or sizzling: it depends on the left foot.', cam: 'hat', actors: { A: A_CFG }, init: { A: { pose: 'sitReach' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    steps: [
      { cap: 'Closed: foot down', txt: 'With the left foot pressing the pedal the two cymbals touch. The sound is short and tight. This is the everyday hi-hat.', cam: 'hat', A: { pose: 'sitReach' }, hi: ['hc'],
        ...pat({ bpm: 80, sub: 2, bars: 2 }, [{ v: 'hc', p: 'XxxxXxxx', vel: 0.9 }]) },
      { cap: 'Open: foot up', txt: 'Lift the left foot a little and the cymbals separate. The same stroke now rings and sizzles. Use it for a special accent, then close it again.', cam: 'hat', A: { pose: 'sitReach' }, hi: ['ho'],
        ...pat({ bpm: 70, sub: 1, bars: 2 }, [{ v: 'ho', p: 'x---x---', vel: 0.9 }]) },
      { cap: 'Closed, then open on the "and"', txt: 'Play closed hits and open the hat on the "and" of 4, then shut it with the foot on the next beat 1.', cam: 'parent', A: { pose: 'sitReach' }, hi: ['hc', 'ho'],
        ...pat({ bpm: 76, sub: 2, bars: 2 }, [{ v: 'hc', p: 'xxxxxxx-', vel: 0.8 }, { v: 'ho', p: '-------x', vel: 0.9 }, { v: 'hp', p: 'x-------', vel: 0.7 }]) },
    ] },

  // ============================================================================================================== 12 DISCO
  { id: 'disco', title: 'Disco beat: four on the floor', blurb: 'Kick on every beat, open hi-hat on the "and".', cam: 'parent', actors: { A: A_CFG }, init: { A: { pose: 'sit' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    steps: [
      { cap: 'Kick on every beat', txt: 'The right foot plays all four beats: "BOOM BOOM BOOM BOOM". Keep it steady and light.', cam: 'feet', A: { pose: 'sitReach' }, hi: ['kd'], heel: 'down',
        ...pat({ bpm: 100, sub: 2, bars: 2 }, [{ v: 'kd', p: 'x-x-x-x-', vel: 0.85 }]) },
      { cap: 'Add the snare on 2 and 4', txt: 'The left hand plays the snare on 2 and 4, as in the rock beat.', cam: 'parent', A: { pose: 'sitReach' }, hi: ['kd', 'sn'],
        ...pat({ bpm: 100, sub: 2, bars: 2 }, [{ v: 'kd', p: 'x-x-x-x-', vel: 0.85 }, { v: 'sn', p: '--x---x-', vel: 0.9 }]) },
      { cap: 'Add the open hi-hat on every "and"', txt: 'Closed hi-hat on the numbers, open (sizzle) on the "and". The left foot lifts up on each "and" and presses down on each number.', cam: 'parent', A: { pose: 'sitReach' }, hi: ['hc', 'ho'],
        ...pat({ bpm: 100, sub: 2, bars: 2 }, [{ v: 'kd', p: 'x-x-x-x-', vel: 0.85 }, { v: 'sn', p: '--x---x-', vel: 0.9 }, { v: 'hc', p: 'x-x-x-x-', vel: 0.7 }, { v: 'ho', p: '-x-x-x-x', vel: 0.85 }]) },
    ] },

  // ============================================================================================================== 13 FILL
  { id: 'fill', title: 'A simple fill around the toms', blurb: 'One bar of groove, one bar of fill, then a crash.', cam: 'parent', actors: { A: A_CFG }, init: { A: { pose: 'sit' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    steps: [
      { cap: 'The groove', txt: 'Start with your rock beat. A fill is a short break in the groove that leads into the next part.', cam: 'parent', A: { pose: 'sitReach' },
        ...pat({ bpm: 76, sub: 2, bars: 1 }, [{ v: 'hc', p: 'xxxxxxxx' }, { v: 'sn', p: '--x---x-', vel: 0.9 }, { v: 'kd', p: 'x---x---', vel: 0.85 }]) },
      { cap: 'Fill: snare, snare, high tom, mid tom', txt: 'Keep the groove for beats 1 and 2. On beats 3 and 4 play four eighth notes moving across the drums: snare, snare, high tom, mid tom. The right hand leaves the hi-hat for the toms.', cam: 'hands', A: { pose: 'sitReach' }, hi: ['sn', 't1', 't2'],
        ...pat({ bpm: 76, sub: 2, bars: 1 }, [{ v: 'hc', p: 'xxxx----' }, { v: 'sn', p: '--x-xx--', limbs: 'LRL' }, { v: 't1', p: '------x-', limb: 'R' }, { v: 't2', p: '-------x', limb: 'R' }, { v: 'kd', p: 'x-------', vel: 0.8 }]) },
      { cap: 'Land on the crash', txt: 'After the fill, hit the crash together with the kick on beat 1 of the next bar. Then go straight back into the groove. Fill is bar 1, crash is bar 2.', cam: 'parent', A: { pose: 'sitReach' }, hi: ['cr', 't1', 't2'],
        ...pat({ bpm: 76, sub: 2, bars: 2 }, [{ v: 'hc', p: 'xxxx-----xxxxxxx' }, { v: 'sn', p: '--x-xx----x---x-', limbs: 'LRLLL' }, { v: 't1', p: '------x---------', limb: 'R' }, { v: 't2', p: '-------x--------', limb: 'R' }, { v: 'cr', p: '--------x-------', vel: 0.9 }, { v: 'kd', p: 'x-------x---x---', vel: 0.9 }]) },
    ] },

  // ============================================================================================================== 14 DYNAMICS
  { id: 'dyn', kit: 'snare', title: 'Dynamics: soft, medium, loud', blurb: 'The height of the stick sets the volume.', cam: 'sideNear', actors: { A: A_CFG }, init: { A: { pose: 'sit' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    steps: [
      { cap: 'Soft (p): about 5 cm', txt: 'The tip starts only a few centimetres above the head. Small, quiet and controlled. Play very soft so a neighbour could not hear.', cam: 'sideNear', A: { pose: 'sit' }, hi: ['sn'],
        marks: [{ t: 'label', text: 'Soft: ~5 cm', x: 0.3, y: 0.72, z: -0.5, s: 0.055, bg: 'rgba(31,140,70,.95)' }],
        ...pat({ bpm: 66, sub: 1, bars: 2 }, [{ v: 'sn', p: 'pppppppp', limbs: 'RL', h: [0.05], vel: 1 }]) },
      { cap: 'Medium (mf): about 15 cm', txt: 'A medium lift: a normal, comfortable sound. Most of your playing lives here.', cam: 'sideNear', A: { pose: 'sit' }, hi: ['sn'],
        marks: [{ t: 'label', text: 'Medium: ~15 cm', x: 0.3, y: 0.84, z: -0.5, s: 0.055, bg: 'rgba(214,150,30,.95)' }],
        ...pat({ bpm: 66, sub: 1, bars: 2 }, [{ v: 'sn', p: 'mmmmmmmm', limbs: 'RL', h: [0.15], vel: 1 }]) },
      { cap: 'Loud (f): about 25 cm', txt: 'A high lift and a relaxed fall. Loud comes from height and speed, never from squeezing the sticks. Use ear protection for loud playing.', cam: 'sideNear', A: { pose: 'sit' }, hi: ['sn'],
        marks: [{ t: 'label', text: 'Loud: ~25 cm', x: 0.3, y: 0.95, z: -0.5, s: 0.055, bg: 'rgba(200,60,40,.95)' }],
        ...pat({ bpm: 66, sub: 1, bars: 2 }, [{ v: 'sn', p: 'ffffffff', limbs: 'RL', h: [0.25], vel: 1 }]) },
      { cap: 'Crescendo: growing louder', txt: 'Start soft and make each stroke a little higher. Then do the reverse (decrescendo). Control is the skill.', cam: 'sideNear', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 76, sub: 1, bars: 2 }, [{ v: 'sn', p: 'pppmmmff', limbs: 'RL', h: [0.05, 0.05, 0.07, 0.12, 0.15, 0.18, 0.24, 0.26], vel: 1 }]) },
    ] },

  // ============================================================================================================== 15 FLAM
  { id: 'flam', kit: 'snare', title: 'The flam (advanced)', blurb: 'A tiny grace note just before the main note.', cam: 'handsTop', actors: { A: A_CFG }, init: { A: { pose: 'sit' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    steps: [
      { cap: 'Two heights, one sound', txt: 'One stick starts very low (the grace note), the other starts high (the main note). They hit almost together, the soft one just before. It sounds like "fl-AM".', cam: 'handsTop', A: { pose: 'sit' }, hi: ['sn'], hold: 1.8 },
      { cap: 'Right flam: left grace, right main (lR)', txt: 'The left stick stays low (about 2 cm), the right stick lifts high (about 15 cm). Both fall together; the low one lands first.', cam: 'both2', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 54, sub: 1, bars: 2 }, [{ v: 'sn', p: 'x---x---', limb: 'R', vel: 0.9, h: [0.15] }]),
        play: { bpm: 54, bars: 2, beats: 4, ev: [[-0.05, 'sn', 'L', 0.3, { h: 0.03 }], [0, 'sn', 'R', 0.9, { h: 0.15 }], [4 * (60 / 54) - 0.05, 'sn', 'L', 0.3, { h: 0.03 }], [4 * (60 / 54), 'sn', 'R', 0.9, { h: 0.15 }]] } },
      { cap: 'Left flam: right grace, left main (rL)', txt: 'Now the other way round. Keep the grace stick low and relaxed, and the sounds close together, not two separate notes.', cam: 'both2', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 54, sub: 1, bars: 2 }, [{ v: 'sn', p: 'x---x---', limb: 'L', vel: 0.9 }]),
        play: { bpm: 54, bars: 2, beats: 4, ev: [[-0.05, 'sn', 'R', 0.3, { h: 0.03 }], [0, 'sn', 'L', 0.9, { h: 0.15 }], [4 * (60 / 54) - 0.05, 'sn', 'R', 0.3, { h: 0.03 }], [4 * (60 / 54), 'sn', 'L', 0.9, { h: 0.15 }]] } },
    ] },

  // ============================================================================================================== 16 PAD AND SMALL SPACE
  { id: 'pad', title: 'Small space: the practice pad', blurb: 'A pad on a table: quiet, cheap and the best way to learn.', cam: 'small', room: 'small', kit: 'pad', actors: { A: { ...A_CFG, seated: true } }, init: { A: { pose: 'sit' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    steps: [
      { cap: 'A pad is a drum with the volume turned down', txt: 'A rubber practice pad on a stand (or on a folded towel on a table) feels like a drum head and is much quieter. Perfect for flats and apartments.', cam: 'small', A: { pose: 'sit' }, hold: 2.6, hi: ['sn'] },
      { cap: 'Sit the same way', txt: 'Keep the pad at about belly-button height, or a little lower. Sit tall on a chair that lets the thighs slope slightly down, feet flat on the floor.', cam: 'sideR', A: { pose: 'sit' }, hold: 2.4 },
      { cap: 'Practise strokes and rudiments', txt: 'Everything with the sticks (single, double, paradiddle) can be practised on the pad. Aim for the same two spots and a relaxed grip.', cam: 'hands', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 70, sub: 2, bars: 2 }, [{ v: 'sn', p: 'xxxxxxxx', limbs: 'RL', vel: 0.7 }]) },
      { cap: 'Quiet tips for the neighbours', txt: 'Put a thick towel or foam under the pad stand feet, practise at sensible times, and think about an electronic kit with headphones for the kit itself.', cam: 'small', A: { pose: 'sit' }, hold: 2.6 },
    ] },

  // ============================================================================================================== 17 HEARING
  { id: 'ears', title: 'Protect the ears', blurb: 'Ear defenders, a quiet pad and short sessions.', cam: 'small', room: 'small', kit: 'pad', actors: { A: { ...A_CFG, muffs: '#e8553d' } }, init: { A: { pose: 'sit' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    steps: [
      { cap: 'Drums are loud: use ear defenders', txt: 'A full drum kit can be loud enough to damage hearing over time. Children should wear child-size ear defenders (over the ears) or musician\'s earplugs when playing a kit.', cam: 'front', A: { pose: 'sit' }, hold: 2.8,
        marks: [{ t: 'label', text: 'Ear defenders', on: 'head', x: 0.0, y: 0.19, z: -0.08, s: 0.11, bg: 'rgba(214,60,40,.95)' }] },
      { cap: 'Play softer, not just with protection', txt: 'Use light sticks, play with a low lift, close the door and keep a practice session short. Pads and electronic kits are the quietest choice.', cam: 'hands', A: { pose: 'sit' }, hi: ['sn'],
        ...pat({ bpm: 72, sub: 2, bars: 2 }, [{ v: 'sn', p: 'xxxxxxxx', limbs: 'RL', vel: 0.6, h: [0.05] }]) },
      { cap: 'If ears ring, stop', txt: 'Ringing, a muffled feeling or a headache means "too loud, too long". Stop, rest, and play quieter next time. Take a break every 15 to 20 minutes.', cam: 'parent', A: { pose: 'sitBreak' }, hold: 2.8 },
    ] },

  // ============================================================================================================== 18 PARENT
  { id: 'parent', title: 'Parent\'s-eye view: what to do and say', blurb: 'Where to sit, what to count, what to praise.', cam: 'both', actors: { A: A_CFG, P: P_CFG }, init: { A: { pose: 'sit' }, P: { ...P_STAND, pose: 'sitRest' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    props: [{ t: 'chair', x: 1.15, z: 0.35, face: 62 }],
    steps: [
      { cap: 'Sit beside, a little behind', txt: 'Sit on the child\'s right side, a little behind, where you can see the hands, the feet and the face. You do not need to be a musician.', cam: 'both', A: { pose: 'sit' }, P: { pose: 'sitRest' }, hold: 2.6,
        marks: [{ t: 'label', text: 'Your seat: you can see hands and feet', x: 1.15, y: 1.75, z: 0.35, s: 0.1, bg: 'rgba(47,111,79,.95)' }] },
      { cap: 'Count it out loud', txt: 'Before the first stroke say "1, 2, 3, 4". Counting out loud keeps the tempo steady and gives your child a start signal.', cam: 'both', A: { pose: 'sit' }, P: { pose: 'sitCount' }, hold: 2.6,
        marks: [{ t: 'label', text: '"1... 2... 3... 4..."', x: 1.0, y: 1.8, z: 0.2, s: 0.12, bg: 'rgba(47,111,79,.95)' }] },
      { cap: 'Watch: shoulders, wrists, face', txt: 'Look for raised shoulders, tight hands or a frowning face. Those mean "too hard": slow the tempo down.', cam: 'both', A: { pose: 'sit' }, P: { pose: 'sitPoint' }, hi: ['hc', 'sn', 'kd'],
        ...pat({ bpm: 76, sub: 2, bars: 2 }, [{ v: 'hc', p: 'xxxxxxxx' }, { v: 'sn', p: '--x---x-', vel: 0.9 }, { v: 'kd', p: 'x---x---', vel: 0.85 }]) },
      { cap: 'Listen: steady beat, even strokes', txt: 'You do not need to read music. Listen for: is the beat steady? Do the two hands sound the same? Does the kick land with the hi-hat? Say what you heard.', cam: 'both', A: { pose: 'sit' }, P: { pose: 'sitCountB' }, hi: ['hc', 'sn', 'kd'],
        ...pat({ bpm: 76, sub: 2, bars: 2 }, [{ v: 'hc', p: 'xxxxxxxx' }, { v: 'sn', p: '--x---x-', vel: 0.9 }, { v: 'kd', p: 'x---x---', vel: 0.85 }]) },
      { cap: 'Praise the effort', txt: 'Say what was good ("your kick and hi-hat landed together!") and give one small thing to try. Keep it playful, and stop while it is still fun.', cam: 'both', A: { pose: 'sit' }, P: { pose: 'sitThumb' }, hold: 2.8,
        marks: [{ t: 'label', text: '"That beat was steady!"', x: 1.0, y: 1.8, z: 0.2, s: 0.12, bg: 'rgba(47,111,79,.95)' }] },
    ] },

  // ============================================================================================================== 19 WARM-UP
  { id: 'warm', title: 'Warm-up: wrists, arms, shoulders', blurb: 'Two minutes before every session, standing up.', cam: WARMCAM, actors: { A: { ...A_CFG, seated: false, sticks: false, bare: true } }, init: { A: { x: 0, z: 0.55, pose: 'stand', face: 0 } },
    steps: [
      { cap: 'Stand tall and shake the hands out', txt: 'Let the arms hang and shake hands and wrists for 10 seconds, like drying them. Loose and floppy.', cam: WARMCAM, A: { z: 0.55, pose: 'shakeL' }, hold: 1.5 },
      { cap: 'Shake the other way', txt: 'Keep shaking, and rock the body gently side to side.', cam: WARMCAM, A: { z: 0.55, pose: 'shakeR' }, hold: 1.5 },
      { cap: 'Wrist circles', txt: 'Arms forward, make slow circles with both wrists, 10 each way. Stay relaxed, no pain.', cam: WARMCAM, A: { z: 0.55, pose: 'wristsA' }, hold: 0.8 },
      { cap: 'Wrist circles: up', txt: 'Let the hands flop up, then down, then round.', cam: WARMCAM, A: { z: 0.55, pose: 'wristsB' }, hold: 0.8, dur: 0.8 },
      { cap: 'Wrist circles: down', txt: 'Keep the elbows soft. 10 circles each way.', cam: WARMCAM, A: { z: 0.55, pose: 'wristsC' }, hold: 0.8, dur: 0.8 },
      { cap: 'Arm circles', txt: 'Arms out to the sides, 10 small circles forward and 10 back. Then reach up tall and stretch.', cam: WARMCAM, A: { z: 0.55, pose: 'armsOut' }, hold: 1.2 },
      { cap: 'Reach and breathe', txt: 'Reach up and breathe in, lower the arms and breathe out. Do not stretch to pain.', cam: WARMCAM, A: { z: 0.55, pose: 'armsUp' }, hold: 1.2 },
      { cap: 'Shoulder shrugs and cross-arm stretch', txt: 'Lift the shoulders to the ears and drop them. Then hug one arm across the chest for 10 seconds, other side too.', cam: WARMCAM, A: { z: 0.55, pose: 'armCross' }, hold: 1.5 },
    ] },

  // ============================================================================================================== 20 FIRST SONG
  { id: 'song', title: 'Your first song: groove, fill, crash', blurb: 'Four bars with a count-in: play along with the click.', cam: 'parent', actors: { A: A_CFG }, init: { A: { pose: 'sit' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    steps: [
      { cap: 'The plan', txt: 'Bars 1 to 3: the rock beat. Bar 4: a fill. Then a crash on the next bar 1. Turn the click on and play along. Slow the tempo down if you need to.', cam: 'kit', A: { pose: 'sit' }, hold: 2.8 },
      { cap: 'Play it: 3 bars groove + 1 bar fill', txt: 'Count "1 2 3 4" first (the count-in). Keep the hi-hat steady during the fill with your eyes on the toms.', cam: 'parent', A: { pose: 'sitReach' }, hi: ['hc', 'sn', 'kd'],
        ...pat({ bpm: 76, sub: 2, bars: 4 }, [{ v: 'hc', p: 'xxxxxxxx xxxxxxxx xxxxxxxx xxxx----' }, { v: 'sn', p: '--x---x- --x---x- --x---x- --x-xx--', limbs: 'LLLLLLLRL' }, { v: 't1', p: '-------- -------- -------- ------x-', limb: 'R' }, { v: 'ft', p: '-------- -------- -------- -------x', limb: 'R' }, { v: 'kd', p: 'x---x--- x---x--- x---x--- x-------', vel: 0.85 }]) },
      { cap: 'Finish with a crash', txt: 'Hit the crash and the kick together on the downbeat and let it ring. Then stop the cymbal by gently holding the edge. Ta-da!', cam: 'kit', A: { pose: 'sitReach' }, hi: ['cr', 'kd'],
        ...pat({ bpm: 76, sub: 1, bars: 1 }, [{ v: 'cr', p: 'x---', vel: 1 }, { v: 'kd', p: 'x---', vel: 0.95 }]) },
    ] },

  // ============================================================================================================== 21 RIDE
  { id: 'ride', title: 'The ride cymbal groove', blurb: 'Move the right hand from the hi-hat to the ride.', cam: 'parent', actors: { A: A_CFG }, init: { A: { pose: 'sit' } }, pre: [[0, 'readyR', 'R'], [0, 'readyL', 'L']],
    steps: [
      { cap: 'Ride: the big, ringing cymbal', txt: 'The ride is on your right. Play the bow (the flat area between the edge and the bell) with the tip. It rings and blends, so play it softer than the snare.', cam: 'parent', A: { pose: 'sitReach' }, hi: ['rd'],
        ...pat({ bpm: 72, sub: 1, bars: 2 }, [{ v: 'rd', p: 'xxxx', vel: 0.75 }]) },
      { cap: 'Ride eighths with kick and snare', txt: 'The same rock beat, but the right hand rides eighth notes on the ride cymbal. Snare on 2 and 4, kick on 1 and 3.', cam: 'parent', A: { pose: 'sitReach' }, hi: ['rd', 'sn', 'kd'],
        ...pat({ bpm: 72, sub: 2, bars: 2 }, [{ v: 'rd', p: 'xxxxxxxx', vel: 0.7 }, { v: 'sn', p: '--x---x-', vel: 0.9 }, { v: 'kd', p: 'x---x---', vel: 0.85 }]) },
    ] },
];

export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
