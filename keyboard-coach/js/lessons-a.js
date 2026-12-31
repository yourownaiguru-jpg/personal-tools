// Lessons 1: the keyboard, sitting, hands, finger numbers, middle C, first song, five fingers, touch, rhythm, reading.
import { pick, C, CP, S } from './lessons-util.js';

export const LESSONS_A = [
  // ------------------------------------------------------------------ THE KEYBOARD
  {
    id: 'keys', title: 'Meet the keyboard', cam: 'keys',
    blurb: 'Sixty-one keys, low to high, black keys in twos and threes, and the note called middle C.',
    actors: pick('A'), init: { A: { pose: 'sit' } },
    steps: [
      S('Sixty-one keys', 'This keyboard has 61 keys: 36 white and 25 black. Each key is one sound.', { cam: 'keys', hold: 2.4, A: { pose: 'sit' }, marks: [{ t: 'span', from: 'C2', to: 'C7', label: '61 keys', ly: 0.06 }] }),
      S('Low on the left, high on the right', 'Keys on the left make low, deep sounds. Keys on the right make high, bright sounds. Listen: left hand low, then right hand high.', { cam: 'keys', hold: 1.2, A: { pose: 'sitReady' },
        play: { bpm: 60, pos: { R: 'C5', L: 'C3' }, lh: 'C3.1 E3.3 G3.5 _*1', rh: '_*3 C5.1 E5.3', lead: 0.4 },
        marks: [{ t: 'name', key: 'C3', text: 'LOW', y: 0.08 }, { t: 'name', key: 'C5', text: 'HIGH', y: 0.08 }] }),
      S('Black keys: twos and threes', 'The black keys come in groups: two together, then three together. This pattern repeats along the whole keyboard.', { cam: { at: [0, 0.62, -0.5], d: 0.9, az: 0, el: 68 }, hold: 3, A: { pose: 'sit' },
        marks: [{ t: 'keys', keys: ['C#4', 'D#4'], c: C.blue, amt: 0.85 }, { t: 'keys', keys: ['F#4', 'G#4', 'A#4'], c: C.orange, amt: 0.85 }, { t: 'label', text: 'Group of 2', x: -0.075, y: 0.78, z: -0.5, s: 0.06 }, { t: 'label', text: 'Group of 3', x: 0.075, y: 0.78, z: -0.5, s: 0.06 }] }),
      S('C is left of the two black keys', 'Find a group of two black keys. The white key just to the left of them is C. Every C looks the same.', { cam: { at: [0, 0.62, -0.5], d: 1.1, az: 0, el: 68 }, hold: 3,
        marks: [{ t: 'keys', keys: ['C3', 'C4', 'C5'], c: C.red, amt: 0.9 }, { t: 'name', key: 'C3', text: 'C' }, { t: 'name', key: 'C4', text: 'C' }, { t: 'name', key: 'C5', text: 'C' }] }),
      S('Middle C', 'The C near the middle of the keyboard is called middle C. It has a gold dot. Press it with your right thumb and listen.', { cam: 'handsR', hold: 1.2, A: { pose: 'sitReady' },
        play: { bpm: 60, pos: { R: 'C4' }, rh: 'C4.1*2 C4.1*2', lead: 0.4 }, marks: [{ t: 'name', key: 'C4', text: 'Middle C' }] }),
      S('Seven letters, then again', 'Only seven letters name the white keys: C D E F G A B. After B, the pattern starts again with C.', { cam: 'hands', hold: 1.2,
        play: { bpm: 70, pos: { R: 'C4' }, rh: 'C4.1 D4.2 E4.3 F4.4 G4.5*2', lead: 0.4 }, marks: [{ t: 'span', from: 'C4', to: 'B4', label: 'C D E F G A B', ly: 0.05 }] }),
    ],
  },

  // ------------------------------------------------------------------ SITTING
  {
    id: 'sit', title: 'Sit tall, sit right', cam: 'side',
    blurb: 'Stool, distance, back, shoulders, elbows, wrists and feet. What good posture looks like from the side.',
    actors: pick('A'), init: { A: { pose: 'sit', ik: '' } },
    steps: [
      S('Slouching hurts', 'A round back and a head poking forward tire the neck and shoulders. The hands get stiff too.', { cam: 'side', hold: 2.2, A: { pose: 'sitSlouch' }, play: { pos: CP },
        marks: [{ t: 'label', text: 'Round back', x: 0.0, y: 1.25, z: 0.15, s: 0.08, bg: 'rgba(200,60,40,.92)' }] }),
      S('Tall back, soft shoulders', 'Sit on the front half of the stool. Grow tall like a string is pulling the top of your head. Let the shoulders drop.', { cam: 'side', hold: 2.4, A: { pose: 'sitReady' }, play: { pos: CP },
        marks: [{ t: 'arrow', a: [0.0, 1.42, 0.12], b: [0.0, 1.62, 0.12], label: 'Tall', c: C.green }] }),
      S('Feet flat on the floor', 'Both feet rest flat on the floor, or on a box if they do not reach. Knees are a little lower than your hips.', { cam: 'feet', hold: 2.4, A: { pose: 'sitReady' }, play: { pos: CP },
        marks: [{ t: 'disc', x: 0.09, z: -0.36, r: 0.07, c: C.green, label: 'Feet flat', ly: 0.18 }, { t: 'disc', x: -0.09, z: -0.36, r: 0.07, c: C.green }] }),
      S('Elbows level with the keys', 'From the side, your forearms should be level, or just a little sloping down to the keys. The elbows hang loose, not tight to your sides and not flapping out.', { cam: 'side', hold: 2.8, A: { pose: 'sitReady' }, play: { pos: CP },
        marks: [{ t: 'arrow', a: [0.34, 0.66, -0.12], b: [0.34, 0.66, -0.4], label: 'Level', c: C.gold, w: 0.004 }] }),
      S('Not too far, not too close', 'Sit about an arm-and-a-half from the keys. Your elbows should be a little in front of your body, never behind it.', { cam: 'side', hold: 2.4, A: { pose: 'sitFar' }, play: { pos: CP },
        marks: [{ t: 'label', text: 'Too far: arms stretch', x: 0.0, y: 1.3, z: 0.1, s: 0.08, bg: 'rgba(200,60,40,.92)' }] }),
      S('Just right', 'Back tall, shoulders soft, elbows level, feet flat. The hands rest gently on the keys. This is the picture to match every day.', { cam: 'side', hold: 2.4, A: { pose: 'sitReady' }, play: { pos: CP, rh: 'C4.1 D4.2 E4.3 D4.2 C4.1*2', lh: 'C3.5*6', lead: 0.4, bpm: 70 },
        marks: [{ t: 'label', text: 'Just right', x: 0.0, y: 1.3, z: 0.1, s: 0.08, bg: 'rgba(31,166,74,.92)' }] }),
    ],
  },

  // ------------------------------------------------------------------ STOOL HEIGHT
  {
    id: 'bench', title: 'Bench and keyboard height', cam: 'side',
    blurb: 'A stool that is too high, too low or just right, and what to do if your child is small.',
    actors: pick('A'), init: { A: { pose: 'sit', ik: '' } },
    steps: [
      S('Too low', 'If the stool is too low, the knees go up, the shoulders hunch and the wrists bend. Add a firm cushion or raise the stool.', { cam: 'side', hold: 2.6, A: { pose: 'sitLow' }, play: { pos: CP },
        marks: [{ t: 'label', text: 'Too low', x: 0, y: 1.2, z: 0.1, s: 0.08, bg: 'rgba(200,60,40,.92)' }] }),
      S('Too high, feet dangling', 'If the stool is too high, the feet dangle and the child rocks and leans on the keys. Lower it, or put a box under the feet.', { cam: 'feet', hold: 2.6, A: { pose: 'sitHigh' }, play: { pos: CP },
        marks: [{ t: 'label', text: 'Feet in the air', x: 0.0, y: 0.38, z: -0.3, s: 0.07, bg: 'rgba(200,60,40,.92)' }] }),
      S('A box for small feet', 'A firm box or a pile of books lets short legs rest flat. Now the child can sit tall and steady.', { cam: 'feet', hold: 2.6, A: { pose: 'sitReady' }, play: { pos: CP },
        marks: [{ t: 'label', text: 'Footrest', x: 0.0, y: 0.3, z: -0.3, s: 0.07, bg: 'rgba(31,166,74,.92)' }] }),
      S('Check from the side', 'Thighs level, feet flat, forearms level. If you cannot change the keyboard height, change the stool height.', { cam: 'side', hold: 2.6, A: { pose: 'sitReady' }, play: { pos: CP, rh: 'G4.5*2 E4.3*2', lh: 'C3.5*4', bpm: 70 } }),
    ],
  },

  // ------------------------------------------------------------------ HAND SHAPE
  {
    id: 'hands', title: 'Hand shape and a loose wrist', cam: 'hands',
    blurb: 'Curved fingers like holding a soft bubble, a level wrist, and a light touch from the arm.',
    actors: pick('A'), init: { A: { pose: 'sit', ik: '' } },
    steps: [
      S('Show me your hands', 'Hold your hands in front of you, fingers loose, as if holding a small soft ball. Fingers are curved, never flat or stiff.', { cam: 'room', hold: 2.4, A: { pose: 'sit' } }),
      S('Hands rest on the keys', 'Now rest the fingertips on five white keys. This is C position: right thumb (1) on middle C, left little finger (5) on the C below.', { cam: 'hands', hold: 3, A: { pose: 'sitReady' }, play: { pos: CP },
        marks: [{ t: 'span', from: 'C4', to: 'G4', label: 'Right hand', c: C.blue }, { t: 'span', from: 'C3', to: 'G3', label: 'Left hand', c: C.orange }] }),
      S('Curved from the side', 'From the side, each finger makes a little bridge. The fingertips (not the flat pad) touch the keys. Look for the arch.', { cam: 'low', hold: 3, A: { pose: 'sitReady' }, play: { pos: CP } }),
      S('Level wrist', 'The wrist stays level with the back of the hand: not dropped below the keys, not stuck up high. Think "a flat table for a cup of tea".', { cam: 'low', hold: 3, A: { pose: 'sitReady' }, play: { pos: CP },
        marks: [{ t: 'arrow', a: [0.1, 0.71, -0.33], b: [0.1, 0.71, -0.46], label: 'Level', c: C.gold, w: 0.003, ly: 0.025, ls: 0.045 }] }),
      S('A light touch, with arm weight', 'Let the weight of a relaxed arm sink into each key, then let it come back up. Do not poke with a stiff finger. Play five slow notes.', { cam: 'hands', hold: 1.2, A: { pose: 'sitReady' },
        play: { bpm: 56, pos: CP, rh: 'C4.1 D4.2 E4.3 F4.4 G4.5*2', art: 'leg', lead: 0.5 } }),
    ],
  },

  // ------------------------------------------------------------------ FINGER NUMBERS
  {
    id: 'fingers', title: 'Finger numbers 1 to 5', cam: 'hands',
    blurb: 'Thumb is 1, then 2, 3, 4, and the little finger is 5. Same on both hands. Each has its own colour.',
    actors: pick('A'), init: { A: { pose: 'sitReady', ik: '' } },
    steps: [
      S('Thumb is 1', 'Count from the thumb: 1 thumb, 2 index finger, 3 middle finger, 4 ring finger, 5 little finger. Both hands use the same numbers.', { cam: 'hands', hold: 2.8, A: { pose: 'sitReady' }, play: { pos: CP } }),
      S('Right hand: 1, 2, 3, 4, 5', 'Press and release each finger in turn, one beat each. Watch the colours: red 1, orange 2, yellow 3, green 4, blue 5.', { cam: 'handsR', hold: 1.2,
        play: { bpm: 64, pos: CP, rh: 'C4.1 D4.2 E4.3 F4.4 G4.5*2', lead: 0.5 } }),
      S('Left hand: 5, 4, 3, 2, 1', 'On the left hand the thumb (1) is the one on the right. Going up the keyboard you use 5, 4, 3, 2, 1.', { cam: 'handsL', hold: 1.2,
        play: { bpm: 64, pos: CP, lh: 'C3.5 D3.4 E3.3 F3.2 G3.1*2', lead: 0.5 } }),
      S('Finger numbers on the page', 'In music the small number above or below a note says which finger to use. Same colours here as on the hands.', { cam: 'hands', hold: 1.2,
        play: { bpm: 64, pos: CP, rh: 'E4.3 D4.2 C4.1 D4.2 E4.3 E4.3 E4.3*2', lead: 0.5 } }),
      S('Both hands together', 'Press the matching fingers of both hands at the same time: thumbs together, then 2s, then 3s. They are on different keys but move as a pair.', { cam: 'hands', hold: 1.2,
        play: { bpm: 56, pos: CP, rh: 'C4.1*2 D4.2*2 E4.3*2', lh: 'G3.1*2 F3.2*2 E3.3*2', art: 'leg', lead: 0.5 } }),
    ],
  },

  // ------------------------------------------------------------------ MIDDLE C AND C POSITION
  {
    id: 'middlec', title: 'Middle C and C position', cam: 'hands',
    blurb: 'Find middle C, put the right hand on C D E F G, and say the note names as you play.',
    actors: pick('A'), init: { A: { pose: 'sitReady', ik: '' } },
    steps: [
      S('Find middle C', 'Find the two black keys near the middle. Middle C is the white key just left of them (it has a gold dot).', { cam: 'keys', hold: 2.4, marks: [{ t: 'keys', keys: ['C4'], c: C.red, amt: 0.9 }, { t: 'name', key: 'C4', text: 'Middle C' }, { t: 'keys', keys: ['C#4', 'D#4'], c: C.blue, amt: 0.6 }] }),
      S('Thumb on C', 'Rest the right thumb (1) on middle C. Put 2 on D, 3 on E, 4 on F and 5 on G. Five fingers, five keys.', { cam: 'handsR', hold: 3, play: { pos: { R: 'C4' } },
        marks: [{ t: 'keys', keys: ['C4', 'D4', 'E4', 'F4', 'G4'], c: C.gold, amt: 0.5 }, { t: 'span', from: 'C4', to: 'G4', label: 'C position', c: C.blue }] }),
      S('Play up: C D E F G', 'Play each note and say its name out loud. Slow and even, one beat each.', { cam: 'handsR', hold: 1.2, play: { bpm: 60, pos: { R: 'C4' }, rh: 'C4.1 D4.2 E4.3 F4.4 G4.5*2', lead: 0.5 } }),
      S('Play down: G F E D C', 'Now come back down, 5 4 3 2 1. Keep the fingers curved.', { cam: 'handsR', hold: 1.2, play: { bpm: 60, pos: { R: 'C4' }, rh: 'G4.5 F4.4 E4.3 D4.2 C4.1*2', lead: 0.5 } }),
      S('Skip a key', 'Now play C, E, G with fingers 1, 3, 5: the same keys with a gap in between. This makes a C chord shape when played together later.', { cam: 'handsR', hold: 1.2, play: { bpm: 60, pos: { R: 'C4' }, rh: 'C4.1 E4.3 G4.5 E4.3 C4.1*2', lead: 0.5 }, marks: [{ t: 'keys', keys: ['C4', 'E4', 'G4'], c: C.green, amt: 0.5 }] }),
    ],
  },

  // ------------------------------------------------------------------ HOT CROSS BUNS
  {
    id: 'hotcross', title: 'First song: Hot Cross Buns', cam: 'hands',
    blurb: 'Three notes, E D C, with fingers 3 2 1. Say the words, then play the tune.',
    actors: pick('A'), init: { A: { pose: 'sitReady', ik: '' } },
    steps: [
      S('Three notes: E D C', 'Use fingers 3, 2, 1 on E, D, C: walking down. Say "Hot cross buns" as you play the first line.', { cam: 'handsR', hold: 1.2, play: { bpm: 72, pos: { R: 'C4' }, rh: 'E4.3 D4.2 C4.1*2', lead: 0.5 }, marks: [{ t: 'keys', keys: ['C4', 'D4', 'E4'], c: C.gold, amt: 0.45 }] }),
      S('Line two is the same', 'Play "Hot cross buns" a second time exactly the same. Long note on C: count 1, 2.', { cam: 'handsR', hold: 1.2, play: { bpm: 72, pos: { R: 'C4' }, rh: 'E4.3 D4.2 C4.1*2 E4.3 D4.2 C4.1*2', lead: 0.5 } }),
      S('One a penny, two a penny', 'Now four quick notes on C, then four quick notes on D. These are half as long as the other notes: count "1 and 2 and".', { cam: 'handsR', hold: 1.2, play: { bpm: 72, pos: { R: 'C4' }, rh: 'C4.1*0.5 C4.1*0.5 C4.1*0.5 C4.1*0.5 D4.2*0.5 D4.2*0.5 D4.2*0.5 D4.2*0.5', lead: 0.5 } }),
      S('The whole tune', 'Put it together: Hot cross buns, Hot cross buns, One a penny two a penny, Hot cross buns.', { cam: 'hands', hold: 1.2,
        play: { bpm: 80, pos: { R: 'C4' }, rh: 'E4.3 D4.2 C4.1*2 E4.3 D4.2 C4.1*2 C4.1*0.5 C4.1*0.5 C4.1*0.5 C4.1*0.5 D4.2*0.5 D4.2*0.5 D4.2*0.5 D4.2*0.5 E4.3 D4.2 C4.1*2', lead: 0.5 } }),
    ],
  },

  // ------------------------------------------------------------------ FIVE FINGERS, BOTH HANDS
  {
    id: 'fivefinger', title: 'Five fingers, both hands', cam: 'hands',
    blurb: 'Right hand on C4 to G4 and left hand on C3 to G3. Hands take turns, then play a tune.',
    actors: pick('A'), init: { A: { pose: 'sitReady', ik: '' } },
    steps: [
      S('Two hands, two positions', 'Right thumb on middle C. Left little finger on the C one octave lower. Each hand has its own five keys.', { cam: 'hands', hold: 2.8, play: { pos: CP }, marks: [{ t: 'span', from: 'C4', to: 'G4', label: 'Right: C4 to G4', c: C.blue }, { t: 'span', from: 'C3', to: 'G3', label: 'Left: C3 to G3', c: C.orange }] }),
      S('Right hand goes up and down', 'Right hand plays C D E F G and back: 1 2 3 4 5 4 3 2 1.', { cam: 'handsR', hold: 1.2, play: { bpm: 80, pos: CP, rh: 'C4.1 D4.2 E4.3 F4.4 G4.5 F4.4 E4.3 D4.2 C4.1*2', lead: 0.5 } }),
      S('Left hand goes up and down', 'Left hand plays the same note names, one octave lower: 5 4 3 2 1 2 3 4 5. The thumb is the highest note.', { cam: 'handsL', hold: 1.2, play: { bpm: 80, pos: CP, lh: 'C3.5 D3.4 E3.3 F3.2 G3.1 F3.2 E3.3 D3.4 C3.5*2', lead: 0.5 } }),
      S('Take turns', 'Right plays four notes, left answers with four. Like a conversation.', { cam: 'hands', hold: 1.2, play: { bpm: 80, pos: CP, rh: 'C4.1 D4.2 E4.3 F4.4 _*4', lh: '_*4 F3.2 E3.3 D3.4 C3.5', lead: 0.5 } }),
      S('Mary Had a Little Lamb', 'E D C D E E E: fingers 3 2 1 2 3 3 3. Right hand alone first. Listen for the tune.', { cam: 'handsR', hold: 1.2,
        play: { bpm: 84, pos: { R: 'C4' }, rh: 'E4.3 D4.2 C4.1 D4.2 E4.3 E4.3 E4.3*2 D4.2 D4.2 D4.2*2 E4.3 G4.5 G4.5*2', lead: 0.5 } }),
    ],
  },

  // ------------------------------------------------------------------ TOUCH
  {
    id: 'touch', title: 'Loud, soft, smooth and bouncy', cam: 'hands',
    blurb: 'Gentle for soft, more arm weight for loud. Smooth notes join together (legato); bouncy notes are short (staccato).',
    actors: pick('A'), init: { A: { pose: 'sitReady', ik: '' } },
    steps: [
      S('Soft: p', 'For a soft sound, press slowly and gently. The Italian word is piano, written p.', { cam: 'handsR', hold: 1.2, play: { bpm: 64, pos: { R: 'C4' }, rh: 'C4.1 D4.2 E4.3 F4.4 G4.5*2', vel: 0.32, art: 'leg', lead: 0.5 }, marks: [{ t: 'label', text: 'soft  (p)', x: 0.1, y: 0.82, z: -0.5, s: 0.06 }] }),
      S('Loud: f', 'For a loud sound, drop the weight of your arm into the key faster. Do not bang with a stiff finger. The word is forte, written f.', { cam: 'handsR', hold: 1.2, play: { bpm: 64, pos: { R: 'C4' }, rh: 'C4.1 D4.2 E4.3 F4.4 G4.5*2', vel: 1, art: 'leg', lead: 0.5 }, marks: [{ t: 'label', text: 'loud  (f)', x: 0.1, y: 0.82, z: -0.5, s: 0.06 }] }),
      S('Smooth: legato', 'Legato means smooth: lift one finger just as the next goes down, so the notes join like a flowing ribbon.', { cam: 'handsR', hold: 1.2, play: { bpm: 60, pos: { R: 'C4' }, rh: 'C4.1 D4.2 E4.3 F4.4 G4.5*2', art: 'leg', lead: 0.5 } }),
      S('Bouncy: staccato', 'Staccato means short and bouncy, like touching a hot pan. The key comes up quickly. Keep the wrist loose.', { cam: 'handsR', hold: 1.2, play: { bpm: 60, pos: { R: 'C4' }, rh: 'C4.1 D4.2 E4.3 F4.4 G4.5*2', art: 'stac', lead: 0.5 } }),
      S('Medium: mf', 'Most music lives in the middle: not too soft, not too loud. Mezzo forte, written mf. Choose the sound to match the mood.', { cam: 'handsR', hold: 1.2, play: { bpm: 60, pos: { R: 'C4' }, rh: 'C4.1 D4.2 E4.3 F4.4 G4.5*2', vel: 0.65, art: 'leg', lead: 0.5 } }),
    ],
  },

  // ------------------------------------------------------------------ RHYTHM
  {
    id: 'rhythm', title: 'Beat and note values', cam: 'hands',
    blurb: 'Feel a steady beat, count 1 2 3 4, and play whole, half, quarter and eighth notes, and rests.',
    actors: pick('A'), init: { A: { pose: 'sitReady', ik: '' } },
    steps: [
      S('Feel the beat', 'The beat is a steady pulse, like a heartbeat or marching feet. Count 1 2 3 4 out loud with the clicks. Turn on Metronome.', { cam: 'hands', hold: 1.2, play: { bpm: 70, pos: { R: 'C4' }, rh: 'C4.1 C4.1 C4.1 C4.1', lead: 0.6 } }),
      S('Quarter note: 1 beat', 'A quarter note lasts one beat. Four quarter notes fill a bar of four. Count 1 2 3 4.', { cam: 'handsR', hold: 1.2, play: { bpm: 70, pos: { R: 'C4' }, rh: 'C4.1 C4.1 C4.1 C4.1 D4.2 D4.2 D4.2 D4.2', lead: 0.6 } }),
      S('Half note: 2 beats', 'A half note lasts two beats: press on 1, hold through 2. Press again on 3.', { cam: 'handsR', hold: 1.2, play: { bpm: 70, pos: { R: 'C4' }, rh: 'C4.1*2 C4.1*2 D4.2*2 D4.2*2', lead: 0.6 } }),
      S('Whole note: 4 beats', 'A whole note lasts four beats: press on 1 and hold while you count 1 2 3 4.', { cam: 'handsR', hold: 1.2, play: { bpm: 70, pos: { R: 'C4' }, rh: 'E4.3*4 E4.3*4', lead: 0.6 } }),
      S('Eighth notes: half a beat', 'Two eighth notes fit in one beat. Count "1 and 2 and 3 and 4 and". They go twice as fast.', { cam: 'handsR', hold: 1.2, play: { bpm: 70, pos: { R: 'C4' }, rh: 'C4.1*0.5 C4.1*0.5 D4.2*0.5 D4.2*0.5 E4.3*0.5 E4.3*0.5 F4.4*0.5 F4.4*0.5 G4.5*2', lead: 0.6 } }),
      S('A rest is silence', 'A rest is a pause: the beat goes on but you do not play. Count it in your head. A quarter rest is 1 beat.', { cam: 'handsR', hold: 1.2, play: { bpm: 70, pos: { R: 'C4' }, rh: 'C4.1 _*1 E4.3 _*1 G4.5 _*1 C4.1*1', lead: 0.6 } }),
      S('Waltz time: 3 beats in a bar', 'Some pieces count 1 2 3, 1 2 3. This is 3/4 time. The first beat is the strongest.', { cam: 'handsR', hold: 1.2, play: { bpm: 84, pos: { R: 'C4' }, rh: 'C4.1*3 E4.3 E4.3 E4.3 G4.5*3', meter: [3, 4], lead: 0.6 } }),
    ],
  },

  // ------------------------------------------------------------------ READING
  {
    id: 'reading', title: 'Reading the staff', cam: 'hands',
    blurb: 'Notes sit on five lines. Higher on the page means higher on the keyboard. Find middle C and read C position.',
    actors: pick('A'), init: { A: { pose: 'sitReady', ik: '' } },
    steps: [
      S('Five lines, four spaces', 'Music is written on a staff of five lines. Notes sit on the lines or in the spaces. The higher the note on the page, the higher the sound.', { cam: 'hands', hold: 1.2, play: { bpm: 56, pos: { R: 'C4' }, rh: 'C4.1 D4.2 E4.3 F4.4 G4.5*2', lead: 0.5 } }),
      S('Two staves, two hands', 'The top staff, with the treble clef, is usually for the right hand. The bottom staff, with the bass clef, is usually for the left hand.', { cam: 'hands', hold: 1.2, play: { bpm: 56, pos: CP, rh: 'E4.3 G4.5 E4.3 C4.1*2', lh: 'C3.5*4 C3.5*2 C3.5*2', lead: 0.5 } }),
      S('Middle C sits just below the staff', 'Middle C is written on a little line of its own below the treble staff: a ledger line. It is the note for the right thumb in C position.', { cam: 'handsR', hold: 1.2, play: { bpm: 56, pos: { R: 'C4' }, rh: 'C4.1*2 D4.2*2', lead: 0.5 } }),
      S('Lines: E G B D F', 'The five lines of the treble staff, from the bottom, are E G B D F. "Every Good Boy Does Fine". In C position, E and G are on lines.', { cam: 'handsR', hold: 1.2, play: { bpm: 56, pos: { R: 'C4' }, rh: 'E4.3 G4.5 E4.3 G4.5*2', lead: 0.5 } }),
      S('Spaces: F A C E', 'The spaces spell F A C E, like the word FACE. F is the lowest space, so the 4th finger in C position plays a space note.', { cam: 'handsR', hold: 1.2, play: { bpm: 56, pos: { R: 'C4' }, rh: 'F4.4 F4.4 E4.3 E4.3 F4.4*2', lead: 0.5 } }),
    ],
  },
];
