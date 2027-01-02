// 3D lessons. A lesson is a short animation made of steps, played with sound.
// actors: A = the child (right-handed, holds the guitar), P = the parent. The child sits at the origin facing -z; metres.
// Each step: cap (short title), txt (plain words), cam (a preset from viewer.js or { at, d, az, el }), dur / hold (seconds),
//   A / P: { pose }       the body (see poses.js); the arms follow the hands
//   L: 'Em' | 'hover' | [[string, fret, finger], ...]   what the fretting hand holds (when nothing is played)
//   m: music, see music.js ({ bpm, chord, pat } | { bpm, chords, pat } | { bpm, notes } | { bpm, tone } | { bpm, clap })
//   hl: [[string, fret, label]]   rings on the fingerboard   fretNums / strNames: number the frets / name the strings
//   gl: [[x, y, z, text]]   labels in the guitar's own frame (x along the neck from the nut, towards the headstock)
//   marks: labels and discs in the room (see world.js)   fn: false hides the finger numbers
// Strings are numbered 1 (thin, high E) to 6 (thick, low E). Fingers: 1 index, 2 middle, 3 ring, 4 little, T thumb.

const kid = (label, extra = {}) => ({ label, shirt: '#2f9d8f', shorts: '#243b53', hair: '#2b1d14', skin: '#e0a778', ...extra });
const PARENT = { label: 'Parent', shirt: '#7a4fa3', shorts: '#3b3b3b', hair: '#3a2a1c', scale: 1.18, skin: '#d99d6d', labelBg: 'rgba(122,79,163,.9)', guitar: false, stool: '#8a6a4a' };
const ONE = { A: kid('You') };
const WITH_P = { A: kid('You'), P: PARENT };
const lab = (text, x, y, z, s = 0.085, bg) => ({ t: 'label', text, x, y, z, s, bg });
const GREEN = 'rgba(25,120,60,.92)', RED = 'rgba(170,40,40,.92)';

export const LESSONS = [
  // ------------------------------------------------------------------ 1
  {
    id: 'meet', title: 'Meet your guitar', cam: 'both', blurb: 'The parts of the guitar and what each one does.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Your guitar, part by part', txt: 'A guitar has three big parts: the headstock, the neck and the body. Strings run along all three.', cam: 'both', hold: 3.2, fn: false,
        gl: [[0.075, 0, 0.05, 'Headstock'], [-0.15, 0.0, 0.07, 'Neck'], [-0.48, 0.0, 0.1, 'Body']] },
      { cap: 'The body makes the sound', txt: 'A string alone is quiet. The hollow body makes it loud. The sound comes out of the sound hole.', cam: 'bodyC', hold: 3.2, fn: false,
        gl: [[-0.405, 0.0, 0.1, 'Sound hole'], [-0.58, 0.0, 0.07, 'Bridge: holds the strings'], [-0.5, 0.1, 0.06, 'Top (soundboard)']] },
      { cap: 'The neck has frets', txt: 'The thin metal bars across the neck are frets. Pressing a string just behind a fret makes a higher note. Frets are counted from the headstock.', cam: 'board', hold: 3.4, fretNums: 5, fn: false,
        gl: [[0.0, 0.05, 0.06, 'Nut'], [-0.15, -0.045, 0.03, 'Fingerboard']] },
      { cap: 'Six strings', txt: 'Six strings. The thickest is string 6 (it is at the top when you hold the guitar). The thinnest is string 1 (the one nearest the floor).', cam: 'hands', hold: 3.4, strNames: true,
        m: { bpm: 90, notes: [[6, 0, 1], [1, 0, 1]] }, fn: false },
      { cap: 'Tuning pegs', txt: 'The pegs on the headstock tighten or loosen each string. Tighter means a higher note. Always turn slowly.', cam: 'head', hold: 3.2, fn: false,
        gl: [[0.06, 0.05, 0.05, 'Tuning pegs'], [0.0, -0.04, 0.03, 'Nut: guides the strings']] },
    ],
  },
  // ------------------------------------------------------------------ 2
  {
    id: 'sit', title: 'How to sit', cam: 'front', blurb: 'A relaxed, tall seat that lets the hands work.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Choose a seat without arms', txt: 'A stool or a firm chair with no arms. Sit on the front half of the seat so your back is free.', cam: 'front', hold: 3, A: { pose: 'sit' }, fn: false,
        marks: [lab('Stool or chair, no arms', 0.5, 0.45, 0, 0.075)] },
      { cap: 'Feet flat, knees about a right angle', txt: 'Both feet flat on the floor. Knees about level with, or just below, the hips. A rolled towel under short feet is fine.', cam: 'legs', hold: 3.4, fn: false,
        marks: [lab('Knees about 90 degrees', 0.0, 0.62, -0.5, 0.075), { t: 'disc', x: 0.13, z: -0.33, r: 0.09, c: '#1fa64a', label: 'Feet flat', ly: 0.2, ls: 0.06 }, { t: 'disc', x: -0.13, z: -0.33, r: 0.09, c: '#1fa64a' }] },
      { cap: 'Back long and tall', txt: 'Sit tall like a string is pulling the top of your head up. Shoulders soft and down, not up by your ears.', cam: 'side', hold: 3.4, A: { pose: 'sitTall' }, fn: false,
        marks: [lab('Back long, shoulders soft', 0.0, 1.35, 0, 0.075, GREEN)] },
      { cap: 'Guitar waist on the right leg', txt: 'The curve of the guitar (the waist) rests on your right thigh. The back of the guitar touches your tummy and chest.', cam: 'front', hold: 3.4, A: { pose: 'sit' }, fn: false,
        marks: [lab('Waist on right thigh', 0.45, 0.4, -0.3, 0.07)] },
      { cap: 'Neck points left and a little up', txt: 'The neck points to your left and tilts up a little. The headstock stays about as high as your shoulder, not lower than your belly button.', cam: 'top', hold: 3.2, fn: false },
      { cap: 'Head up, glance down', txt: 'Look at the strings with a small nod, not by dropping your whole head. Take a break every few minutes and shake out your hands.', cam: 'side', hold: 3.2, A: { pose: 'sitLook' }, fn: false },
    ],
  },
  // ------------------------------------------------------------------ 3
  {
    id: 'posture', title: 'Posture: spot the problem', cam: 'side', blurb: 'The common habits that cause sore backs and wrists, and the fix for each.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Good', txt: 'Tall back, soft shoulders, feet flat. This is the target.', cam: 'side', hold: 2.6, A: { pose: 'sit' }, fn: false, marks: [lab('Good', 0.6, 1.2, 0, 0.1, GREEN)] },
      { cap: 'Slouching', txt: 'A round back and a poking-out head. It tires the neck and shoulders. Fix: sit on the front of the seat, tall, and lift the guitar neck rather than lowering your head.', cam: 'side', hold: 3.8, A: { pose: 'sitSlouch' }, fn: false, marks: [lab('Round back', 0.6, 1.1, 0, 0.1, RED)] },
      { cap: 'Stool too low', txt: 'Knees higher than the hips tips the guitar up and makes the hands work harder. Fix: a higher seat, or sit on a firm cushion.', cam: 'legs', hold: 3.6, A: { pose: 'sitLow' }, fn: false, marks: [lab('Knees too high', 0.0, 0.72, -0.5, 0.08, RED)] },
      { cap: 'Stool too high', txt: 'Dangling feet make you lean forward and grip the guitar. Fix: a lower seat, or a footstool under your feet.', cam: 'legs', hold: 3.6, A: { pose: 'sitHigh' }, fn: false, marks: [lab('Feet not flat', 0.0, 0.28, -0.5, 0.08, RED)] },
      { cap: 'Back to good', txt: 'Reset in three steps: feet flat, back tall, shoulders soft. Do this every time you sit down to play.', cam: 'side', hold: 3, A: { pose: 'sitTall' }, fn: false, marks: [lab('Reset', 0.6, 1.2, 0, 0.1, GREEN)] },
    ],
  },
  // ------------------------------------------------------------------ 4
  {
    id: 'strings', title: 'The six strings', cam: 'hands', blurb: 'Names, numbers and sounds of the open strings.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Low to high', txt: 'From the thickest string to the thinnest: E, A, D, G, B, E. Open means you play the string without pressing any fret.', cam: 'board', hold: 2.4, strNames: true, fn: false, L: 'hover',
        m: { bpm: 72, notes: [[6, 0, 1], [5, 0, 1], [4, 0, 1], [3, 0, 1], [2, 0, 1], [1, 0, 1.5]] } },
      { cap: 'A way to remember', txt: 'Eddie Ate Dynamite, Good Bye Eddie: E A D G B E. Say it out loud as you play each string.', cam: 'hands', hold: 2.4, strNames: true, fn: false,
        m: { bpm: 72, notes: [[6, 0, 1], [5, 0, 1], [4, 0, 1], [3, 0, 1], [2, 0, 1], [1, 0, 1.5]] } },
      { cap: 'Thick is low, thin is high', txt: 'Fat strings make low, deep notes. Thin strings make high, bright notes. Listen: string 6, then string 1.', cam: 'strum', hold: 2.4, fn: false,
        m: { bpm: 60, notes: [[6, 0, 1.5], [1, 0, 1.5]] } },
      { cap: 'Two E strings', txt: 'There are two E strings. They are the same note name but the thin one is much higher. Try string 6, then string 1.', cam: 'board', hold: 2.4, strNames: true, fn: false, hl: [[6, 0, 'E'], [1, 0, 'E']],
        m: { bpm: 60, notes: [[6, 0, 1.5], [1, 0, 1.5]] } },
    ],
  },
  // ------------------------------------------------------------------ 5
  {
    id: 'tune', title: 'Tuning by ear', cam: 'head', blurb: 'Match each string to a reference tone. No microphone needed.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Why we tune', txt: 'Strings go out of tune as they stretch and as the room warms or cools. Tune at the start of every practice. An out-of-tune guitar makes even good playing sound wrong.', cam: 'head', hold: 3.6, fn: false, L: 'hover' },
      { cap: 'Listen to the tone', txt: 'Press play to hear the 6th string note (E). Then pluck your 6th string and listen. They should sound like one steady note.', cam: 'head', hold: 1.0, fn: false, hl: [[6, 0, 'E']], strNames: true,
        m: { bpm: 60, tone: [[6, 3.2]] } },
      { cap: 'Tighter is higher', txt: 'If your string sounds lower (flat), turn the peg to tighten it a little. If it is higher (sharp), loosen it. Turn slowly. A slow wobble in the sound means you are close; the wobble stops when you match.', cam: 'head', hold: 3.8, fn: false },
      { cap: 'Thick to thin', txt: 'Tune in order: 6th (E), 5th (A), 4th (D), 3rd (G), 2nd (B), 1st (E). Listen to each tone, then match your string to it.', cam: 'board', hold: 1.0, fn: false, strNames: true,
        m: { bpm: 60, tone: [[6, 2.2], [5, 2.2], [4, 2.2], [3, 2.2], [2, 2.2], [1, 2.2]] } },
      { cap: 'Gentle hands', txt: 'Turn the peg in small bits and stop if a string feels very tight. New nylon strings stretch for days, so tune again and again. A parent can do the last tiny turns.', cam: 'head', hold: 3.6, fn: false },
    ],
  },
  // ------------------------------------------------------------------ 6
  {
    id: 'pick', title: 'The picking hand', cam: 'strum', blurb: 'How to hold a pick and make a clean down-stroke.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Hold the pick like a pinch', txt: 'Rest the pick on the side of your bent index finger. Put your thumb on top. Only the tip of the pick sticks out, about the width of a fingernail.', cam: 'pinch', hold: 3.8, fn: false, L: 'hover' },
      { cap: 'Forearm rests on the guitar', txt: 'Let your forearm rest on the top edge of the guitar. The hand floats over the sound hole. Wrist loose, like a small wave goodbye.', cam: 'strum', hold: 3.6, fn: false },
      { cap: 'Down-stroke on one string', txt: 'Swing from the wrist, not the elbow. The pick goes down through the string and stops in the air. Try the 3rd string. Say "down" each time.', cam: 'strum', hold: 1.0, fn: false,
        m: { bpm: 60, notes: [[3, 0, 1], [3, 0, 1], [3, 0, 1], [3, 0, 1]] } },
      { cap: 'Strum all the strings', txt: 'Now brush all six strings in one smooth down-stroke. Loose wrist, steady pace. Open strings are fine for now.', cam: 'strum', hold: 1.0, fn: false, L: 'hover',
        m: { bpm: 60, chord: 'open', pat: 'D . D . D . D .' } },
      { cap: 'Soft and steady beats loud and wild', txt: 'Aim for an even sound. Count 1, 2, 3, 4 out loud while the pick moves down on each beat.', cam: 'both', hold: 1.0, fn: false,
        m: { bpm: 70, chord: 'open', pat: 'D . D . D . D .', reps: 2 } },
    ],
  },
  // ------------------------------------------------------------------ 7
  {
    id: 'hand', title: 'The fretting hand', cam: 'thumb', blurb: 'Thumb, curved fingers, tips just behind the fret.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Thumb behind the neck', txt: 'The thumb rests on the back of the neck, roughly behind the middle finger. Think of holding a small pillow, not squeezing a lemon.', cam: 'thumb', hold: 3.6, L: 'hover' },
      { cap: 'Fingers are numbered 1 to 4', txt: '1 is the index finger, 2 the middle, 3 the ring, 4 the little finger. T is the thumb. The numbers show on the fingertips.', cam: 'chord', hold: 3.2, L: [[2, 1, 1], [2, 2, 2], [2, 3, 3], [2, 4, 4]], hl: [[2, 1, '1'], [2, 2, '2'], [2, 3, '3'], [2, 4, '4']] },
      { cap: 'Curved fingers, tips down', txt: 'Curve the fingers like you are holding a ball. Press with the very tip, not the flat pad, so you do not touch the next string.', cam: 'chord', hold: 3.6, L: [[2, 1, 1]] },
      { cap: 'Just behind the fret', txt: 'Put the fingertip close to the fret wire on the side nearest the headstock. That is where the note rings clearly with the least pressure. Pressing in the middle of the space makes a buzz.', cam: 'chord', hold: 3.6, L: [[2, 1, 1]], hl: [[2, 1, '1']] },
      { cap: 'One finger for each fret', txt: 'Finger 1 on fret 1, finger 2 on fret 2, finger 3 on fret 3, finger 4 on fret 4. Press, listen, lift.', cam: 'board', hold: 1.0,
        m: { bpm: 60, notes: [[2, 1, 1], [2, 2, 1], [2, 3, 1], [2, 4, 1]] }, hl: [[2, 1, '1'], [2, 2, '2'], [2, 3, '3'], [2, 4, '4']] },
    ],
  },
  // ------------------------------------------------------------------ 8
  {
    id: 'notes', title: 'First notes: B C D and E F G', cam: 'board', blurb: 'Notes on the two thinnest strings, with the right finger for each.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'B is the open 2nd string', txt: 'Play string 2 with no finger. This note is B. It is a "free" note: no finger needed.', cam: 'board', hold: 1.0, hl: [[2, 0, 'B']], L: 'hover',
        m: { bpm: 60, notes: [[2, 0, 1], [2, 0, 1.5]] } },
      { cap: 'C is finger 1, fret 1', txt: 'Finger 1 on string 2, fret 1. This note is C. Listen: it is one step up from B.', cam: 'board', hold: 1.0, hl: [[2, 1, 'C']],
        m: { bpm: 60, notes: [[2, 1, 1.5], [2, 0, 1.5]] } },
      { cap: 'D is finger 3, fret 3', txt: 'Finger 3 on string 2, fret 3. This is D. Finger 2 hovers above fret 2. Keep the fingertips curved.', cam: 'board', hold: 1.0, hl: [[2, 3, 'D']],
        m: { bpm: 60, notes: [[2, 3, 1.5], [2, 0, 1.5]] } },
      { cap: 'B, C, D together', txt: 'Play B (open), C (finger 1), D (finger 3), and come back down. Count 1, 2, 3, 4 steadily.', cam: 'board', hold: 1.0, hl: [[2, 0, 'B'], [2, 1, 'C'], [2, 3, 'D']],
        m: { bpm: 66, notes: [[2, 0, 1], [2, 1, 1], [2, 3, 1], [2, 1, 1], [2, 0, 2]] } },
      { cap: 'E, F, G on the 1st string', txt: 'String 1: E is open, F is finger 1 on fret 1, G is finger 3 on fret 3. Same pattern, one string higher.', cam: 'board', hold: 1.0, hl: [[1, 0, 'E'], [1, 1, 'F'], [1, 3, 'G']],
        m: { bpm: 66, notes: [[1, 0, 1], [1, 1, 1], [1, 3, 1], [1, 1, 1], [1, 0, 2]] } },
      { cap: 'Mix the two strings', txt: 'Now a little tune: B C D E F G, then back down. Take it slowly. Two strings, three fingers.', cam: 'both', hold: 1.0,
        m: { bpm: 72, notes: [[2, 0, 1], [2, 1, 1], [2, 3, 1], [1, 0, 1], [1, 1, 1], [1, 3, 1], [1, 1, 1], [1, 0, 1], [2, 3, 1], [2, 1, 1], [2, 0, 2]] } },
    ],
  },
  // ------------------------------------------------------------------ 9
  {
    id: 'scale', title: 'C major scale', cam: 'board', blurb: 'The first full scale: C D E F G A B C, in first position.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Start on C (string 5, fret 3)', txt: 'C is finger 3 on the thick 5th string. A scale is a ladder of notes going up one step at a time.', cam: 'board', hold: 1.0, hl: [[5, 3, 'C']], m: { bpm: 60, notes: [[5, 3, 2]] } },
      { cap: 'D E F on string 4', txt: 'D is open (no finger). E is finger 2 on fret 2. F is finger 3 on fret 3.', cam: 'board', hold: 1.0, hl: [[4, 0, 'D'], [4, 2, 'E'], [4, 3, 'F']], m: { bpm: 66, notes: [[4, 0, 1], [4, 2, 1], [4, 3, 1]] } },
      { cap: 'G A on string 3', txt: 'G is open. A is finger 2 on fret 2.', cam: 'board', hold: 1.0, hl: [[3, 0, 'G'], [3, 2, 'A']], m: { bpm: 66, notes: [[3, 0, 1], [3, 2, 1]] } },
      { cap: 'B C on string 2', txt: 'B is open. C is finger 1 on fret 1. That is the top of the scale.', cam: 'board', hold: 1.0, hl: [[2, 0, 'B'], [2, 1, 'C']], m: { bpm: 66, notes: [[2, 0, 1], [2, 1, 2]] } },
      { cap: 'The whole scale', txt: 'C D E F G A B C. Go slowly and keep the fingers close to the strings. Then try it coming back down.', cam: 'both', hold: 1.0,
        m: { bpm: 80, notes: [[5, 3, 1], [4, 0, 1], [4, 2, 1], [4, 3, 1], [3, 0, 1], [3, 2, 1], [2, 0, 1], [2, 1, 2]] } },
      { cap: 'Down again', txt: 'Play it backwards: C B A G F E D C. The same fingers, in reverse. It should sound like walking down stairs.', cam: 'both', hold: 1.0,
        m: { bpm: 80, notes: [[2, 1, 1], [2, 0, 1], [3, 2, 1], [3, 0, 1], [4, 3, 1], [4, 2, 1], [4, 0, 1], [5, 3, 2]] } },
    ],
  },
  // ------------------------------------------------------------------ 10
  {
    id: 'tab', title: 'Reading tab', cam: 'both', blurb: 'Tab shows which string and which fret. The strip under the stage scrolls with the music.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Six lines are six strings', txt: 'Tab has six lines. The bottom line is the thick 6th string, the top line is the thin 1st string. A number on a line says which fret to press. 0 means open.', cam: 'board', hold: 4, strNames: true, fn: false, L: 'hover' },
      { cap: 'Read left to right', txt: 'Notes are played in order from left to right, like words in a book. Watch the strip: the tab slides past the line in the middle as the music plays.', cam: 'both', hold: 1.0,
        m: { bpm: 66, notes: [[2, 1, 1], [2, 3, 1], [2, 1, 1], [2, 0, 1]] } },
      { cap: 'Numbers stacked = play together', txt: 'Numbers lined up in a column are played at the same time. That is a chord. This is Em: 2 on string 5 and 2 on string 4, with the other strings open.', cam: 'both', hold: 1.0,
        m: { bpm: 66, chord: 'Em', pat: 'D . . . D . . .' } },
      { cap: 'Try a tiny tune', txt: 'Read it as you watch: 0 on string 1, 1 on string 1, 3 on string 1, then back. The finger numbers are shown on the fingertips.', cam: 'board', hold: 1.0,
        m: { bpm: 70, notes: [[1, 0, 1], [1, 1, 1], [1, 3, 1], [1, 1, 1], [1, 0, 2]] } },
    ],
  },
  // ------------------------------------------------------------------ 11
  {
    id: 'rhythm', title: 'Beats and counting', cam: 'wide', blurb: 'Feel the beat first. Clapping rhythms away from the guitar.', guitar: false,
    actors: WITH_P, init: { A: { pose: 'sitClap', x: 0, z: 0 }, P: { pose: 'parentClap', x: 1.0, z: -0.15, face: 100 } },
    steps: [
      { cap: 'The beat is a steady pulse', txt: 'Like a heartbeat or a clock. Count 1, 2, 3, 4 and clap on every count. Keep it very even.', cam: 'wide', hold: 1.0, A: { pose: 'sitClap' }, P: { pose: 'parentClap' }, m: { bpm: 72, clap: 'X . x . x . x .', reps: 2 }, fn: false },
      { cap: 'Quarter notes: 1 beat each', txt: 'One clap on each beat. Say "ta, ta, ta, ta".', cam: 'wide', hold: 1.0, m: { bpm: 72, clap: 'X . x . x . x .', reps: 2 }, fn: false },
      { cap: 'Half notes: 2 beats', txt: 'One clap, then wait a beat. Say "ta - a, ta - a". Count the waiting beat in your head.', cam: 'wide', hold: 1.0, m: { bpm: 72, clap: 'X . . . X . . .', reps: 2 }, fn: false },
      { cap: 'Eighth notes: 2 per beat', txt: 'Two quick claps on each beat. Say "1 and 2 and 3 and 4 and". The "and" is the half-way point.', cam: 'wide', hold: 1.0, m: { bpm: 66, clap: 'X x x x x x x x', reps: 2 }, fn: false },
      { cap: 'Mix them', txt: 'Clap: 1, 2, 3 and 4. Parent and child can swap: one claps the beat, the other claps the rhythm.', cam: 'wide', hold: 1.0, m: { bpm: 66, clap: 'X . x . x x x .', reps: 2 }, fn: false },
    ],
  },
  // ------------------------------------------------------------------ 12
  {
    id: 'em', title: 'Em: your first chord', cam: 'chord', blurb: 'E minor with two fingers, then strum it.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Two fingers: 2 and 3', txt: 'Finger 2 on string 5, fret 2. Finger 3 on string 4, fret 2. Both strings use fret 2. Strings 3, 2 and 1 stay open.', cam: 'chord', hold: 3.6, L: 'Em', hl: [[5, 2, '2'], [4, 2, '3']] },
      { cap: 'All six strings ring', txt: 'Strum all six strings for Em. If one sounds dull or buzzy, a finger is touching it or is too far from the fret.', cam: 'hands', hold: 1.0, m: { bpm: 60, chord: 'Em', pat: 'D . D . D . D .' } },
      { cap: 'Check each string', txt: 'Pick the strings one by one, from 6 to 1. Each should ring clearly. Fix any that does not by curving the fingers more.', cam: 'board', hold: 1.0, L: 'Em',
        m: { bpm: 72, notes: [[6, 0, 1], [5, 2, 1, 2], [4, 2, 1, 3], [3, 0, 1], [2, 0, 1], [1, 0, 1]] } },
      { cap: 'Strum Em in time', txt: 'Down, down, down, down: one strum on each beat. Count 1, 2, 3, 4.', cam: 'both', hold: 1.0, m: { bpm: 72, chord: 'Em', pat: 'D . D . D . D .', reps: 2 } },
      { cap: 'Parent check', txt: 'Look from the front: are the fingertips close to the frets, with space under the fingers? Is the thumb behind the neck? Is the wrist relaxed?', cam: 'chord', hold: 3.4, L: 'Em' },
    ],
  },
  // ------------------------------------------------------------------ 13
  {
    id: 'am', title: 'Am: three fingers', cam: 'chord', blurb: 'A minor: the same shape as Em, one string lower, plus finger 1.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Three fingers: 2, 3 and 1', txt: 'Finger 2 on string 4, fret 2. Finger 3 on string 3, fret 2. Finger 1 on string 2, fret 1. Do not play string 6.', cam: 'chord', hold: 3.8, L: 'Am', hl: [[4, 2, '2'], [3, 2, '3'], [2, 1, '1']] },
      { cap: 'Strum from string 5', txt: 'Start the strum on the 5th string (A). Aim the pick at the 5th string and brush down to the 1st. Leave the thick 6th string alone.', cam: 'strum', hold: 1.0, m: { bpm: 60, chord: 'Am', pat: 'D . D . D . D .' } },
      { cap: 'Same shape as Em', txt: 'Compare: Em was fingers 2 and 3 on strings 5 and 4. Am is the same two fingers, one string lower, with finger 1 added.', cam: 'hands', hold: 1.0, m: { bpm: 66, chords: [['Em', 1], ['Am', 1]], pat: 'D . . . D . . .' } },
      { cap: 'Strum Am in time', txt: 'Four down-strokes in a row. Keep the fingers curved and the thumb behind the neck.', cam: 'both', hold: 1.0, m: { bpm: 72, chord: 'Am', pat: 'D . D . D . D .', reps: 2 } },
    ],
  },
  // ------------------------------------------------------------------ 14
  {
    id: 'd', title: 'D: a small triangle', cam: 'chord', blurb: 'D major uses the three thinnest strings, plus the open D string.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Three fingers in a triangle', txt: 'Finger 1 on string 3, fret 2. Finger 2 on string 1, fret 2. Finger 3 on string 2, fret 3. The fingers make a small triangle.', cam: 'chord', hold: 3.8, L: 'D', hl: [[3, 2, '1'], [1, 2, '2'], [2, 3, '3']] },
      { cap: 'Only four strings', txt: 'Play the four thinnest strings (4, 3, 2, 1). Start the strum on the open 4th string (D). Skip strings 5 and 6.', cam: 'strum', hold: 1.0, m: { bpm: 60, chord: 'D', pat: 'D . D . D . D .' } },
      { cap: 'Space between the fingers', txt: 'Squeezed fingers touch each other and mute strings. Keep a little gap and stand each fingertip straight up.', cam: 'chord', hold: 3.4, L: 'D' },
      { cap: 'Strum D in time', txt: 'Count 1, 2, 3, 4 and strum down on each beat.', cam: 'both', hold: 1.0, m: { bpm: 72, chord: 'D', pat: 'D . D . D . D .', reps: 2 } },
    ],
  },
  // ------------------------------------------------------------------ 15
  {
    id: 'ae', title: 'A and E', cam: 'chord', blurb: 'Two more major chords.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'A: three fingers in a row', txt: 'Fingers 1, 2 and 3 on fret 2 of strings 4, 3 and 2. They sit side by side like three people on a bench. Play strings 5 to 1.', cam: 'chord', hold: 3.8, L: 'A', hl: [[4, 2, '1'], [3, 2, '2'], [2, 2, '3']] },
      { cap: 'Strum A', txt: 'Start on string 5 and brush down. If the thin string sounds muted, the third finger may be leaning on it. Arch it up.', cam: 'strum', hold: 1.0, m: { bpm: 66, chord: 'A', pat: 'D . D . D . D .' } },
      { cap: 'E: Em plus one finger', txt: 'Start from Em (fingers 2 and 3 on strings 5 and 4, fret 2) and add finger 1 on string 3, fret 1. All six strings ring.', cam: 'chord', hold: 3.8, L: 'E', hl: [[5, 2, '2'], [4, 2, '3'], [3, 1, '1']] },
      { cap: 'Strum E', txt: 'Strum all six strings. The chord sounds bright and happy compared with Em.', cam: 'strum', hold: 1.0, m: { bpm: 66, chord: 'E', pat: 'D . D . D . D .' } },
      { cap: 'Em to E and back', txt: 'Add and lift finger 1 to change between sad (Em) and happy (E). The other two fingers do not move.', cam: 'hands', hold: 1.0, m: { bpm: 60, chords: [['Em', 1], ['E', 1]], pat: 'D . D . D . D .' } },
    ],
  },
  // ------------------------------------------------------------------ 16
  {
    id: 'cg', title: 'C and G', cam: 'chord', blurb: 'The two chords with bigger stretches. Go slowly.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'C: a staircase', txt: 'Finger 3 on string 5, fret 3. Finger 2 on string 4, fret 2. Finger 1 on string 2, fret 1. Strings 3 and 1 are open. Play strings 5 to 1.', cam: 'chord', hold: 4, L: 'C', hl: [[5, 3, '3'], [4, 2, '2'], [2, 1, '1']] },
      { cap: 'Strum C', txt: 'Brush down from string 5. The stretch is wide for small hands. If it is hard, work on it for a few minutes a day, never until it hurts.', cam: 'strum', hold: 1.0, m: { bpm: 60, chord: 'C', pat: 'D . D . D . D .' } },
      { cap: 'G: fingers 2, 1 and 3', txt: 'Finger 2 on string 6, fret 3. Finger 1 on string 5, fret 2. Finger 3 on string 1, fret 3. Strings 4, 3 and 2 are open.', cam: 'chord', hold: 4, L: 'G', hl: [[6, 3, '2'], [5, 2, '1'], [1, 3, '3']] },
      { cap: 'Strum G', txt: 'All six strings. The big reach between string 6 and string 1 is the hard part. Keep your wrist relaxed.', cam: 'strum', hold: 1.0, m: { bpm: 60, chord: 'G', pat: 'D . D . D . D .' } },
      { cap: 'C to G', txt: 'Change slowly and count. It is fine to take a whole bar to place the fingers.', cam: 'hands', hold: 1.0, m: { bpm: 54, chords: [['C', 1], ['G', 1]], pat: 'D . . . D . . .' } },
    ],
  },
  // ------------------------------------------------------------------ 17
  {
    id: 'strum', title: 'Strumming patterns', cam: 'strum', blurb: 'Down, up and the pattern with a heartbeat.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Down on every beat', txt: 'Four down-strokes in each bar. Count 1, 2, 3, 4. Use the Em chord.', cam: 'strum', hold: 1.0, m: { bpm: 72, chord: 'Em', pat: 'D . D . D . D .', reps: 2 }, L: 'Em' },
      { cap: 'Down and up', txt: 'Down on the number, up on the "and": 1 and 2 and 3 and 4 and. The hand keeps moving down-up-down-up like a pendulum.', cam: 'strum', hold: 1.0, m: { bpm: 66, chord: 'Em', pat: 'D U D U D U D U', reps: 2 }, L: 'Em' },
      { cap: 'Skip some: the pattern', txt: 'The pattern: down, down-up, (miss), up-down-up. Count: 1, 2 and, (3) and 4 and. The hand still swings; it just misses the strings on beat 3.', cam: 'both', hold: 1.0, m: { bpm: 66, chord: 'Em', pat: 'D . D U . U D U', reps: 2 }, L: 'Em' },
      { cap: 'Same pattern on Am', txt: 'Change chords every two bars. The pattern stays the same, only the fingers change.', cam: 'both', hold: 1.0, m: { bpm: 66, chords: [['Em', 2], ['Am', 2]], pat: 'D . D U . U D U' } },
      { cap: 'Slow it down', txt: 'Use the speed control to play along slower. Even strums matter more than fast ones.', cam: 'strum', hold: 3.2, fn: false },
    ],
  },
  // ------------------------------------------------------------------ 18
  {
    id: 'change', title: 'Changing chords', cam: 'both', blurb: 'Move all the fingers at once, close to the strings.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Lift together, land together', txt: 'Do not move one finger at a time. Lift all the fingers a little and move the whole hand as one shape.', cam: 'chord', hold: 3.2, L: 'Em' },
      { cap: 'Em to Am, slowly', txt: 'Em: fingers 2 and 3 on strings 5 and 4. Slide the same shape down one string and add finger 1 on string 2. Count 1, 2, 3, 4 and change on the next 1.', cam: 'both', hold: 1.0, m: { bpm: 54, chords: [['Em', 1], ['Am', 1], ['Em', 1], ['Am', 1]], pat: 'D . D . D . D .' } },
      { cap: 'Name it before you move', txt: 'Look at where the fingers must go before you lift. Say the chord name out loud, "Am", and then go.', cam: 'chord', hold: 3.2, L: 'Am' },
      { cap: 'Em, Am, D, Em', txt: 'Four chords, one bar each. Strum four down-strokes per bar. If you miss a change, keep the strum going and rejoin at the next bar.', cam: 'both', hold: 1.0, m: { bpm: 60, chords: [['Em', 1], ['Am', 1], ['D', 1], ['Em', 1]], pat: 'D . D . D . D .' } },
      { cap: 'Speed up a tiny bit', txt: 'When four changes in a row are clean, raise the tempo a small step. Slow and clean wins.', cam: 'both', hold: 1.0, m: { bpm: 72, chords: [['Em', 1], ['Am', 1], ['D', 1], ['Em', 1]], pat: 'D . D . D . D .' } },
    ],
  },
  // ------------------------------------------------------------------ 19
  {
    id: 'ode', title: 'Ode to Joy', cam: 'board', blurb: 'A famous tune by Beethoven (public domain) on the two thin strings.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Line 1: E E F G, G F E D', txt: 'Strings 1 and 2. E is open, F is finger 1, G is finger 3 on string 1. D is finger 3 on string 2.', cam: 'board', hold: 1.0, hl: [[1, 0, 'E'], [1, 1, 'F'], [1, 3, 'G'], [2, 3, 'D']],
        m: { bpm: 72, notes: [[1, 0, 1], [1, 0, 1], [1, 1, 1], [1, 3, 1], [1, 3, 1], [1, 1, 1], [1, 0, 1], [2, 3, 1]] } },
      { cap: 'Line 2: C C D E, E D D', txt: 'C is finger 1 on string 2. D is finger 3 on string 2. E is the open 1st string.', cam: 'board', hold: 1.0, hl: [[2, 1, 'C'], [2, 3, 'D'], [1, 0, 'E']],
        m: { bpm: 72, notes: [[2, 1, 1], [2, 1, 1], [2, 3, 1], [1, 0, 1], [1, 0, 1.5], [2, 3, 0.5], [2, 3, 2]] } },
      { cap: 'Line 3: the tune again', txt: 'E E F G, G F E D, again. Listen for how the tune goes up and then steps down.', cam: 'both', hold: 1.0,
        m: { bpm: 72, notes: [[1, 0, 1], [1, 0, 1], [1, 1, 1], [1, 3, 1], [1, 3, 1], [1, 1, 1], [1, 0, 1], [2, 3, 1]] } },
      { cap: 'Line 4: the ending', txt: 'C C D E, D C C. The last note C is long: hold it for two beats.', cam: 'both', hold: 1.0,
        m: { bpm: 72, notes: [[2, 1, 1], [2, 1, 1], [2, 3, 1], [1, 0, 1], [2, 3, 1.5], [2, 1, 0.5], [2, 1, 2]] } },
      { cap: 'Play the whole tune', txt: 'Put the lines together. Keep the beat steady; slow down with the speed control if you need to.', cam: 'both', hold: 1.0,
        m: { bpm: 80, notes: [[1, 0, 1], [1, 0, 1], [1, 1, 1], [1, 3, 1], [1, 3, 1], [1, 1, 1], [1, 0, 1], [2, 3, 1], [2, 1, 1], [2, 1, 1], [2, 3, 1], [1, 0, 1], [1, 0, 1.5], [2, 3, 0.5], [2, 3, 2]] } },
    ],
  },
  // ------------------------------------------------------------------ 20
  {
    id: 'twinkle', title: 'Twinkle, Twinkle', cam: 'board', blurb: 'An old French tune on the thicker strings (public domain).',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'C C G G on strings 5 and 3', txt: 'C is finger 3 on string 5, fret 3. G is the open 3rd string. Play: C C, G G.', cam: 'board', hold: 1.0, hl: [[5, 3, 'C'], [3, 0, 'G']],
        m: { bpm: 72, notes: [[5, 3, 1], [5, 3, 1], [3, 0, 1], [3, 0, 1]] } },
      { cap: 'A A G', txt: 'A is finger 2 on string 3, fret 2. Then G (open) for two beats.', cam: 'board', hold: 1.0, hl: [[3, 2, 'A'], [3, 0, 'G']],
        m: { bpm: 72, notes: [[3, 2, 1], [3, 2, 1], [3, 0, 2]] } },
      { cap: 'F F E E D D C', txt: 'On string 4: F is finger 3, E is finger 2, D is open. Then C on string 5 (finger 3).', cam: 'board', hold: 1.0, hl: [[4, 3, 'F'], [4, 2, 'E'], [4, 0, 'D'], [5, 3, 'C']],
        m: { bpm: 72, notes: [[4, 3, 1], [4, 3, 1], [4, 2, 1], [4, 2, 1], [4, 0, 1], [4, 0, 1], [5, 3, 2]] } },
      { cap: 'The first two lines', txt: 'C C G G A A G, F F E E D D C. Listen for the tune that goes up and then comes back down.', cam: 'both', hold: 1.0,
        m: { bpm: 80, notes: [[5, 3, 1], [5, 3, 1], [3, 0, 1], [3, 0, 1], [3, 2, 1], [3, 2, 1], [3, 0, 2], [4, 3, 1], [4, 3, 1], [4, 2, 1], [4, 2, 1], [4, 0, 1], [4, 0, 1], [5, 3, 2]] } },
    ],
  },
  // ------------------------------------------------------------------ 21
  {
    id: 'sunrise', title: 'Sunrise Strum (a piece to play)', cam: 'both', blurb: 'A short piece written for this tool: four chords and a pattern.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Four chords', txt: 'Em, Am, D, Em. One bar each. Each bar has the pattern: down, down-up, up-down-up.', cam: 'both', hold: 3, L: 'Em' },
      { cap: 'Bars 1 and 2: Em, Am', txt: 'Count 1, 2 and, 3 and 4 and. Keep the hand swinging.', cam: 'both', hold: 1.0, m: { bpm: 72, chords: [['Em', 1], ['Am', 1]], pat: 'D . D U . U D U' } },
      { cap: 'Bars 3 and 4: D, Em', txt: 'D uses the thin strings: start the strum on string 4. Last chord: Em, let it ring.', cam: 'both', hold: 1.0, m: { bpm: 72, chords: [['D', 1], ['Em', 1]], pat: 'D . D U . U D U' } },
      { cap: 'The whole piece', txt: 'Play it through twice. When it sounds easy, parent and child can play it together: one strums, one counts.', cam: 'both', hold: 1.0, m: { bpm: 76, chords: [['Em', 1], ['Am', 1], ['D', 1], ['Em', 1], ['Em', 1], ['Am', 1], ['D', 1], ['Em', 1]], pat: 'D . D U . U D U' } },
      { cap: 'The finish', txt: 'End on one big down-strum of Em and hold the sound until it fades. Take a bow!', cam: 'front', hold: 1.0, A: { pose: 'sitCheer' }, L: 'Em', m: { bpm: 60, chord: 'Em', pat: 'D' } },
    ],
  },
  // ------------------------------------------------------------------ 22
  {
    id: 'riff', title: 'A walking riff', cam: 'board', blurb: 'A short original riff on the two thick strings.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Strings 5 and 4', txt: 'This riff uses the A string (5) and the D string (4). The open strings are free; the fingered notes use finger 2 (fret 2).', cam: 'board', hold: 3, hl: [[5, 0, 'A'], [5, 2, 'B'], [4, 0, 'D'], [4, 2, 'E']], L: 'hover' },
      { cap: 'Part 1', txt: 'A (open), B (finger 2), A (open), then D (open). Pick down on every note.', cam: 'board', hold: 1.0, m: { bpm: 80, notes: [[5, 0, 1], [5, 2, 1], [5, 0, 1], [4, 0, 1]] } },
      { cap: 'Part 2', txt: 'D (open), E (finger 2), D (open), then back to A (open).', cam: 'board', hold: 1.0, m: { bpm: 80, notes: [[4, 0, 1], [4, 2, 1], [4, 0, 1], [5, 0, 1]] } },
      { cap: 'The whole riff', txt: 'Play both parts twice. Keep the picking hand steady. Parent claps the beat for extra fun.', cam: 'both', hold: 1.0,
        m: { bpm: 88, notes: [[5, 0, 1], [5, 2, 1], [5, 0, 1], [4, 0, 1], [4, 0, 1], [4, 2, 1], [4, 0, 1], [5, 0, 1], [5, 0, 1], [5, 2, 1], [5, 0, 1], [4, 0, 1], [4, 0, 1], [4, 2, 1], [4, 0, 1], [5, 0, 2]] } },
    ],
  },
  // ------------------------------------------------------------------ 23
  {
    id: 'warmup', title: 'Hand warm-up', cam: 'front', blurb: 'Shake, stretch, then a slow finger exercise.',
    actors: ONE, init: { A: { pose: 'sitShake' } },
    steps: [
      { cap: 'Shake out the hands', txt: 'Hold your hands loose and shake them for ten seconds, like flicking off water. Roll the shoulders back twice.', cam: 'front', hold: 3.4, A: { pose: 'sitShake' }, fn: false, guitarOff: true },
      { cap: 'Gentle finger stretch', txt: 'Open the hand wide, then make a loose fist. Five times each hand. Never push a stretch until it hurts.', cam: 'front', hold: 3.4, A: { pose: 'sitClap' }, fn: false, guitarOff: true },
      { cap: 'Sit and set up', txt: 'Sit tall, guitar on the right leg, thumb behind the neck.', cam: 'both', hold: 2.4, A: { pose: 'sit' }, L: 'hover' },
      { cap: 'Spider: 1 2 3 4', txt: 'Slowly walk the fingers up the 2nd string: finger 1 on fret 1, 2 on fret 2, 3 on fret 3, 4 on fret 4. Listen for every note to ring.', cam: 'board', hold: 1.0,
        m: { bpm: 60, notes: [[2, 1, 1], [2, 2, 1], [2, 3, 1], [2, 4, 1], [2, 4, 1], [2, 3, 1], [2, 2, 1], [2, 1, 1]] } },
      { cap: 'Easy does it', txt: 'Warm-up should feel pleasant. Slow, light and gentle. No pain at any time.', cam: 'front', hold: 3, A: { pose: 'sitTall' }, fn: false },
    ],
  },
  // ------------------------------------------------------------------ 24
  {
    id: 'sore', title: 'Sore fingers and calluses', cam: 'hands', blurb: 'What is normal, what is too much, and how to help.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Fingertips get tender', txt: 'In the first weeks the fingertips can feel sore or a little numb. This is normal. Keep sessions short: 10 minutes, then a rest.', cam: 'hands', hold: 3.4, L: [[2, 1, 1]] },
      { cap: 'Light touch', txt: 'Press only as hard as you need for a clear note. Hard squeezing makes fingers sore and the hand tired.', cam: 'board', hold: 3.2, L: [[2, 1, 1]], hl: [[2, 1, '1']] },
      { cap: 'Calluses come slowly', txt: 'In a few weeks the skin toughens. Do not rub or peel it. Wash and dry the hands, and moisturise at night.', cam: 'hands', hold: 3.4, L: 'hover' },
      { cap: 'Stop if it hurts', txt: 'Soreness is fine. Sharp pain, a blister that breaks, or pain in the wrist or hand means stop and rest. Talk to a teacher or a doctor if it keeps coming back.', cam: 'front', hold: 3.8, A: { pose: 'sitShake' }, fn: false },
      { cap: 'Nylon or steel?', txt: 'Nylon strings are softer on young fingers than steel strings. Start with a nylon-string (classical) guitar. A teacher can help a child move to steel later.', cam: 'hands', hold: 3.8, A: { pose: 'sit' }, L: 'hover' },
    ],
  },
  // ------------------------------------------------------------------ 25
  {
    id: 'parent', title: 'How a parent can coach', cam: 'duo', blurb: 'Sit beside, listen, and use a few simple words. You do not need to play.',
    actors: WITH_P, init: { A: { pose: 'sit' }, P: { pose: 'parentSit', x: 1.0, z: -0.25, face: 100 } },
    steps: [
      { cap: 'Sit where you can see the hands', txt: 'Sit in front and a little to the side of your child so you can see the fretboard. A chair or the floor is fine.', cam: 'duo', hold: 3.4, P: { pose: 'parentSit' }, L: 'hover', fn: false },
      { cap: 'Point and name', txt: 'Use the finger numbers: "Which finger? Number 2. Which string? The fifth." The tool shows the numbers on the fingertips so you can read along.', cam: 'duo', hold: 3.4, P: { pose: 'parentPoint' }, L: 'Em', hl: [[5, 2, '2'], [4, 2, '3']] },
      { cap: 'Count out loud', txt: 'Count 1, 2, 3, 4 for the beat. It is the best help a non-musician can give.', cam: 'duo', hold: 1.0, P: { pose: 'parentClap' }, m: { bpm: 66, chord: 'Em', pat: 'D . D . D . D .', reps: 2 }, fn: false },
      { cap: 'Listen for one thing', txt: 'Ask only: "Did every string ring?" A buzz or a dull "thunk" means a finger is too far from the fret or touches the next string.', cam: 'duo', hold: 3.4, P: { pose: 'parentSit' }, L: 'Em', fn: false },
      { cap: 'Praise effort', txt: 'Say what you noticed: "Your fingers were curved", "That change was smooth." Stop on a good note, not a tired one.', cam: 'duo', hold: 3.4, P: { pose: 'parentCheer' }, A: { pose: 'sitCheer' }, fn: false },
    ],
  },
  // ------------------------------------------------------------------ 26
  {
    id: 'care', title: 'Caring for the guitar', cam: 'both', blurb: 'Keep it safe, clean and in tune.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Wipe the strings', txt: 'After playing, wipe the strings and the neck with a soft dry cloth. Clean hands before playing help strings last.', cam: 'board', hold: 3.2, L: 'hover', fn: false },
      { cap: 'Not too hot, not too damp', txt: 'Do not leave the guitar in sunlight, in a hot car, or next to a heater or a damp wall. Wood bends and cracks with big changes.', cam: 'wide', hold: 3.6, fn: false },
      { cap: 'Put it in its case or on a stand', txt: 'A guitar lying on a chair gets knocked off. Use a case, a gig bag, or a wall hook. Loosen the strings only if a teacher says so.', cam: 'wide', hold: 3.6, fn: false },
      { cap: 'Strings do not last forever', txt: 'When strings sound dull or will not stay in tune, it is time for a new set. A parent can change them with a teacher or a short video.', cam: 'head', hold: 3.6, fn: false },
    ],
  },
  // ------------------------------------------------------------------ 27
  {
    id: 'space', title: 'A practice corner in a small home', cam: 'wide', venue: 'small', blurb: 'A stool, a mat, a stand and a few house rules.',
    actors: WITH_P, init: { A: { pose: 'sit', x: 0, z: 0 }, P: { pose: 'parentSit', x: 0.95, z: 0.1, face: 100 } },
    steps: [
      { cap: 'A fixed corner', txt: 'A little space of about 1.5 m by 1.5 m is enough: a stool without arms, a music stand or a book on a shelf, and a mat or rug.', cam: 'wide', hold: 3.6, fn: false },
      { cap: 'Good light, no distractions', txt: 'Sit near a window or lamp. Put the phone and the TV away. Leave the guitar on a stand or wall hook where it is easy to pick up.', cam: 'wide', hold: 3.6, fn: false },
      { cap: 'Be a good neighbour', txt: 'Agree practice times: no early mornings or late nights. Nylon strings are quiet. A rug or mat softens the sound.', cam: 'duo', hold: 3.8, P: { pose: 'parentSit' }, fn: false },
      { cap: 'Ready to play', txt: 'Sit tall, check the tuning, and play the first chord of the day.', cam: 'both', hold: 1.0, m: { bpm: 66, chord: 'Em', pat: 'D . D . D . D .' }, L: 'Em' },
    ],
  },
  // ------------------------------------------------------------------ 28
  {
    id: 'lamb', title: 'Mary Had a Little Lamb', cam: 'board', blurb: 'A friendly nursery tune on strings 1 and 2.',
    actors: ONE, init: { A: { pose: 'sit' } },
    steps: [
      { cap: 'Mar-y had a lit-tle lamb', txt: 'E D C D E E E. E is the open 1st string. D is finger 3 on string 2, C is finger 1 on string 2.', cam: 'board', hold: 1.0, hl: [[1, 0, 'E'], [2, 3, 'D'], [2, 1, 'C']],
        m: { bpm: 80, notes: [[1, 0, 1], [2, 3, 1], [2, 1, 1], [2, 3, 1], [1, 0, 1], [1, 0, 1], [1, 0, 2]] } },
      { cap: 'Lit-tle lamb', txt: 'D D D, then E G G. G is finger 3 on string 1.', cam: 'board', hold: 1.0, hl: [[2, 3, 'D'], [1, 0, 'E'], [1, 3, 'G']],
        m: { bpm: 80, notes: [[2, 3, 1], [2, 3, 1], [2, 3, 2], [1, 0, 1], [1, 3, 1], [1, 3, 2]] } },
      { cap: 'The whole tune', txt: 'Mary had a little lamb, little lamb, little lamb. Play it all and sing along.', cam: 'both', hold: 1.0,
        m: { bpm: 84, notes: [[1, 0, 1], [2, 3, 1], [2, 1, 1], [2, 3, 1], [1, 0, 1], [1, 0, 1], [1, 0, 2], [2, 3, 1], [2, 3, 1], [2, 3, 2], [1, 0, 1], [1, 3, 1], [1, 3, 2], [1, 0, 1], [2, 3, 1], [2, 1, 1], [2, 3, 1], [1, 0, 1], [1, 0, 1], [1, 0, 1], [1, 0, 1], [2, 3, 1], [2, 3, 1], [1, 0, 1], [2, 3, 1], [2, 1, 3]] } },
    ],
  },
];

export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
