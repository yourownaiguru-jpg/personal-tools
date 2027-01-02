// Lessons 2: scales, chords, left hand, songs, black keys, pedal, practice, parent, small space.
import { pick, C, CP, S } from './lessons-util.js';
const H = (o) => ({ cam: 'hands', ...o });
const base = (t, extra) => ({ actors: pick('A'), init: { A: { pose: 'sitReady', ik: '' } }, cam: 'hands', ...t, ...extra });

export const LESSONS_B = [
  base({ id: 'cscale', title: 'C major scale, one octave', blurb: 'Eight white keys from C to C. Thumb tucks under the hand after finger 3.' }, { steps: [
    S('Eight notes, C to C', 'A scale is notes in order going up. C major uses only white keys: C D E F G A B C.', H({ cam: 'handsR', play: { bpm: 72, pos: { R: 'C4' }, rh: 'C4.1 D4.2 E4.3 F4.4 G4.5*1 _*1 _*2', lead: 0.5 }, marks: [{ t: 'span', from: 'C4', to: 'C5', label: 'C major scale', c: C.blue, z: -0.15, ly: 0.024, ls: 0.024 }] })),
    S('Fingers 1 2 3, thumb under, 1 2 3 4 5', 'Going up: play 1 2 3, then tuck the thumb under to play F, and carry on 1 2 3 4 5. Let the hand turn only a little: the thumb does the work.', H({ cam: 'underR', play: { bpm: 60, pos: { R: 'C4' }, rh: 'C4.1 D4.2 E4.3 F4.1 G4.2 A4.3 B4.4 C5.5*2', lead: 0.5 } })),
    S('Coming down: over the thumb', 'Coming down: 5 4 3 2 1, then pass finger 3 over the thumb and play 3 2 1.', H({ cam: 'underR', play: { bpm: 60, pos: { R: 'C4' }, rh: 'C5.5 B4.4 A4.3 G4.2 F4.1 E4.3 D4.2 C4.1*2', lead: 0.5 } })),
    S('Left hand scale', 'Left hand going up: 5 4 3 2 1, then pass finger 3 over the thumb, 3 2 1 up to the top C.', H({ cam: 'underL', play: { bpm: 60, pos: { L: 'C3' }, lh: 'C3.5 D3.4 E3.3 F3.2 G3.1 A3.3 B3.2 C4.1*2', lead: 0.5 } })),
    S('Slow and even', 'Aim for the same speed and the same loudness on every note. Use the tempo control and loop to practise the thumb move.', H({ cam: 'handsR', play: { bpm: 80, pos: { R: 'C4' }, rh: 'C4.1 D4.2 E4.3 F4.1 G4.2 A4.3 B4.4 C5.5 B4.4 A4.3 G4.2 F4.1 E4.3 D4.2 C4.1*2', art: 'leg', lead: 0.6 } })),
  ] }),

  base({ id: 'cscale2', title: 'C major scale, two octaves', blurb: 'Keep going up. The hand glides to the right, thumb under every seven notes.' }, { steps: [
    S('Two octaves', 'Now keep the scale going: C to C to C. The thumb goes under after 3 each time, in the same place.', H({ cam: 'handsR', play: { bpm: 72, pos: { R: 'C4' }, rh: 'C4.1 D4.2 E4.3 F4.1 G4.2 A4.3 B4.4 C5.1 D5.2 E5.3 F5.1 G5.2 A5.3 B5.4 C6.5*2', lead: 0.5 }, marks: [{ t: 'span', from: 'C4', to: 'C6', label: 'Two octaves', c: C.blue, z: -0.15, ly: 0.024, ls: 0.024 }] })),
    S('Follow the thumb', 'Watch the thumb tuck under as the hand moves along. Keep the wrist quiet and the elbow floating along with the hand.', H({ cam: 'underR', play: { bpm: 56, pos: { R: 'C4' }, rh: 'C4.1 D4.2 E4.3 F4.1 G4.2 A4.3 B4.4 C5.1 D5.2 E5.3 F5.1 G5.2 A5.3 B5.4 C6.5*2', art: 'leg', lead: 0.5 } })),
    S('Both hands, one octave apart', 'Both hands can play the scale together, an octave apart. Start with hands separate; this is for later.', H({ play: { bpm: 56, pos: { R: 'C4', L: 'C3' }, rh: 'C4.1 D4.2 E4.3 F4.1 G4.2 A4.3 B4.4 C5.5*2', lh: 'C3.5 D3.4 E3.3 F3.2 G3.1 A3.3 B3.2 C4.1*2', lead: 0.5 } })),
  ] }),

  base({ id: 'chords', title: 'Chords: C, F, G and Am', blurb: 'Three notes pressed together. Four chords unlock hundreds of songs.' }, { steps: [
    S('What is a chord', 'A chord is three or more notes played together. It sounds full and happy or sad, like a colour behind a tune.', H({ cam: 'handsR', play: { bpm: 60, pos: { R: 'C4' }, rh: 'C4.1+E4.3+G4.5*4', lead: 0.5 }, marks: [{ t: 'keys', keys: ['C4', 'E4', 'G4'], c: C.green, amt: 0.5 }] })),
    S('C chord: C E G', 'Fingers 1, 3 and 5 on C, E and G. Press all three together and let your arm weight fall.', H({ cam: 'handsR', play: { bpm: 60, pos: { R: 'C4' }, rh: 'C4.1+E4.3+G4.5*2 _*2 C4.1+E4.3+G4.5*2 _*2', lead: 0.5 } })),
    S('F chord: F A C', 'Move the hand to F, A and C, still 1, 3, 5. Same shape, new place.', H({ cam: 'handsR', play: { bpm: 60, pos: { R: 'F4' }, rh: 'F4.1+A4.3+C5.5*2 _*2 F4.1+A4.3+C5.5*2 _*2', lead: 0.5 } })),
    S('G chord: G B D', 'Now G, B and D with 1, 3, 5. Bright and ready to go home to C.', H({ cam: 'handsR', play: { bpm: 60, pos: { R: 'G4' }, rh: 'G4.1+B4.3+D5.5*2 _*2 G4.1+B4.3+D5.5*2 _*2', lead: 0.5 } })),
    S('A minor chord: A C E', 'A, C and E, 1 3 5, sounds gentler and a little sad. That is a minor chord.', H({ cam: 'handsR', play: { bpm: 60, pos: { R: 'A4' }, rh: 'A4.1+C5.3+E5.5*2 _*2 A4.1+C5.3+E5.5*2 _*2', lead: 0.5 } })),
  ] }),

  base({ id: 'changes', title: 'Changing chords smoothly', blurb: 'Lift together, move together, land together. C to F to G to C.' }, { steps: [
    S('Lift, move, land', 'To change chords, lift the whole hand a little, move it as one shape, and land all three fingers together.', H({ cam: 'faceR', play: { bpm: 64, pos: { R: 'C4' }, rh: 'C4.1+E4.3+G4.5*2 F4.1+A4.3+C5.5*2 G4.1+B4.3+D5.5*2 C4.1+E4.3+G4.5*2', lead: 0.6 } })),
    S('C F G C', 'Four chords, two beats each. Count 1 2 and change on the next 1.', H({ cam: 'hands', play: { bpm: 70, pos: { R: 'C4' }, rh: 'C4.1+E4.3+G4.5*2 F4.1+A4.3+C5.5*2 G4.1+B4.3+D5.5*2 C4.1+E4.3+G4.5*2', lead: 0.6 } })),
    S('C Am F G', 'A famous four-chord loop: C, A minor, F, G. Many pop songs use it.', H({ cam: 'hands', play: { bpm: 70, pos: { R: 'C4' }, rh: 'C4.1+E4.3+G4.5*2 A4.1+C5.3+E5.5*2 F4.1+A4.3+C5.5*2 G4.1+B4.3+D5.5*2', lead: 0.6 } })),
  ] }),

  base({ id: 'lefthand', title: 'Left-hand patterns', blurb: 'The left hand keeps the beat: single notes, then broken chords.' }, { steps: [
    S('Left hand is the helper', 'The left hand plays lower notes and keeps the pulse, like a drummer. Start with just the root note.', H({ cam: 'handsL', play: { bpm: 70, pos: CP, lh: 'C3.5*2 C3.5*2 C3.5*2 C3.5*2', lead: 0.5 } })),
    S('Broken chord: 5 1 3 1', 'Play the chord notes one at a time: C, G, E, G with 5, 1, 3, 1. Smooth and steady.', H({ cam: 'handsL', play: { bpm: 72, pos: CP, lh: 'C3.5 G3.1 E3.3 G3.1 C3.5 G3.1 E3.3 G3.1', lead: 0.5 } })),
    S('Fifths', 'Press the bottom and top of the chord together: C and G. A simple, strong accompaniment.', H({ cam: 'handsL', play: { bpm: 70, pos: CP, lh: 'C3.5+G3.1*2 C3.5+G3.1*2 F3.5+C4.1*2 G3.5+D4.1*2', lead: 0.5 } })),
    S('Walking bass', 'Step up and down the notes of the scale in the left hand while the right hand holds a long note.', H({ cam: 'hands', play: { bpm: 70, pos: CP, lh: 'C3.5 D3.4 E3.3 F3.2 G3.1 F3.2 E3.3 D3.4', rh: 'E4.3*8', lead: 0.5 } })),
  ] }),

  base({ id: 'together', title: 'Hands together', blurb: 'The right hand plays the tune, the left hand plays a steady helper.' }, { steps: [
    S('Start slow', 'Left hand holds a long note while the right hand plays the tune. Then swap the job.', H({ play: { bpm: 60, pos: CP, rh: 'C4.1 D4.2 E4.3 F4.4 G4.5*2 _*2', lh: 'C3.5*4 C3.5*4', lead: 0.5 } })),
    S('Different notes at once', 'This is the tricky part: two hands, two different jobs. Practise each hand alone first, then together at half speed.', H({ play: { bpm: 56, pos: CP, rh: 'E4.3*2 D4.2*2 C4.1*4', lh: 'C3.5*1 G3.1*1 C3.5*1 G3.1*1 C3.5*4', lead: 0.5 } })),
    S('A simple duet', 'Right hand tune, left hand anchor. Loop it and use slow tempo until it feels easy, then speed up.', H({ play: { bpm: 70, pos: CP, rh: 'G4.5 E4.3 G4.5 E4.3 D4.2 C4.1*2', lh: 'C3.5*2 G3.1*2 C3.5*2 G3.1*2', lead: 0.6 } })),
  ] }),

  base({ id: 'ode', title: 'Ode to Joy', blurb: 'Beethoven\'s famous tune (public domain). Stays in C position, right hand.' }, { steps: [
    S('Line one', 'E E F G, G F E D. Fingers 3 3 4 5, 5 4 3 2. Walk up and down the five keys.', H({ cam: 'handsR', play: { bpm: 84, pos: { R: 'C4' }, rh: 'E4.3 E4.3 F4.4 G4.5 G4.5 F4.4 E4.3 D4.2', lead: 0.6 } })),
    S('Line two', 'C C D E, then E D D. The last note is long.', H({ cam: 'handsR', play: { bpm: 84, pos: { R: 'C4' }, rh: 'C4.1 C4.1 D4.2 E4.3 E4.3*1.5 D4.2*0.5 D4.2*2', lead: 0.6 } })),
    S('The full tune', 'Line one, line two, then line one again, ending on C.', H({ play: { bpm: 90, pos: { R: 'C4' }, rh: 'E4.3 E4.3 F4.4 G4.5 G4.5 F4.4 E4.3 D4.2 C4.1 C4.1 D4.2 E4.3 E4.3*1.5 D4.2*0.5 D4.2*2', lh: 'C3.5*4 G3.1*4 C3.5*4 G3.1*4', lead: 0.6 } })),
  ] }),

  base({ id: 'twinkle', title: 'Twinkle, Twinkle, Little Star', blurb: 'A first tune that moves by jumps and steps, with a left-hand helper.' }, { steps: [
    S('First line', 'C C G G A A G. Fingers 1 1 5 5 then 6th note: the hand shifts up one key. Move the whole hand, not just a finger.', H({ cam: 'handsR', play: { bpm: 80, pos: { R: 'C4' }, rh: 'C4.1 C4.1 G4.5 G4.5 A4.5 A4.5 G4.5*2', lead: 0.6 } })),
    S('Second line', 'F F E E D D C. Come back down to C.', H({ cam: 'handsR', play: { bpm: 80, pos: { R: 'C4' }, rh: 'F4.4 F4.4 E4.3 E4.3 D4.2 D4.2 C4.1*2', lead: 0.6 } })),
    S('With the left hand', 'Add C and G in the left hand, two beats each, to make the tune sound full.', H({ play: { bpm: 84, pos: CP, rh: 'C4.1 C4.1 G4.5 G4.5 A4.5 A4.5 G4.5*2 F4.4 F4.4 E4.3 E4.3 D4.2 D4.2 C4.1*2', lh: 'C3.5*2 C3.5*2 F3.5*2 C3.5*2 F3.5*2 C3.5*2 G3.5*2 C3.5*2', lead: 0.6 } })),
  ] }),

  base({ id: 'jingle', title: 'Jingle Bells', blurb: 'Six notes and a repeat. Great for hand shifts and counting.' }, { steps: [
    S('Jingle bells', 'E E E, three long notes. Say "jin-gle bells" as you play.', H({ cam: 'handsR', play: { bpm: 100, pos: { R: 'C4' }, rh: 'E4.3 E4.3 E4.3*2 E4.3 E4.3 E4.3*2', lead: 0.6 } })),
    S('Jingle all the way', 'E G C D E. Reach to G with finger 5, then back to C with the thumb.', H({ cam: 'handsR', play: { bpm: 100, pos: { R: 'C4' }, rh: 'E4.3 G4.5 C4.1 D4.2 E4.3*4', lead: 0.6 } })),
    S('Fast and merry', 'Add the second part: F F F F, F E E E E, E D D E D G.', H({ cam: 'hands', play: { bpm: 108, pos: { R: 'C4' }, rh: 'E4.3 E4.3 E4.3*2 E4.3 E4.3 E4.3*2 E4.3 G4.5 C4.1 D4.2 E4.3*4 F4.4 F4.4 F4.4 F4.4 F4.4 E4.3 E4.3 E4.3 E4.3 D4.2 D4.2 E4.3 D4.2*2 G4.5*2', lead: 0.6 } })),
  ] }),

  base({ id: 'raag', title: 'A pentatonic tune (original)', blurb: 'An original five-note tune in the style of Indian folk melodies. Safe for beginners, uses all five fingers.' }, { steps: [
    S('Five notes: C D E G A', 'The pentatonic scale has five notes and no sharps. Skipping F and B makes every combination sound pleasant.', H({ cam: 'handsR', play: { bpm: 80, pos: { R: 'C4' }, rh: 'C4.1 D4.2 E4.3 G4.4 A4.5*2', lead: 0.5 }, marks: [{ t: 'keys', keys: ['C4', 'D4', 'E4', 'G4', 'A4'], c: C.gold, amt: 0.55 }] })),
    S('A little tune', 'Play it slowly with a lilting feel. Add the left-hand drone, a long C and G together.', H({ play: { bpm: 76, pos: { R: 'C4', L: 'C3' }, rh: 'E4.3*1.5 D4.2*0.5 C4.1 D4.2 E4.3 G4.4 A4.5*2 G4.4 E4.3 D4.2 C4.1*3', lh: 'C3.5+G3.1*6 C3.5+G3.1*6', lead: 0.6 } })),
  ] }),

  base({ id: 'blacks', title: 'Black keys: sharps and flats', blurb: 'A sharp is the key just right; a flat is just left. Black keys have two names.' }, { steps: [
    S('Sharp goes right', 'A sharp (#) means the next key to the right, usually black. C sharp is the black key right of C.', H({ cam: 'handsR', play: { bpm: 70, pos: { R: 'C4' }, rh: 'C4.1 C#4.2 D4.2*2', lead: 0.5 }, marks: [{ t: 'keys', keys: ['C#4'], c: C.red, amt: 0.9 }, { t: 'name', key: 'C#4', text: 'C#' }] })),
    S('Flat goes left', 'A flat (b) means the next key to the left. D flat is the same black key as C sharp: two names for one sound.', H({ cam: 'handsR', play: { bpm: 70, pos: { R: 'C4' }, rh: 'D4.2 Db4.2 C4.1*2', lead: 0.5 }, marks: [{ t: 'keys', keys: ['C#4'], c: C.red, amt: 0.9 }, { t: 'name', key: 'C#4', text: 'C# = Db' }] })),
    S('Chromatic: every key', 'Play every key, white and black, going up. Finger 3 plays every black key, the thumb plays the white keys, and finger 2 takes F.', H({ cam: 'handsR', play: { bpm: 72, pos: { R: 'C4' }, rh: 'C4.1 C#4.3 D4.1 D#4.3 E4.1 F4.2 F#4.3 G4.1*2', lead: 0.5 } })),
    S('G major: one black key', 'Starting on G, the scale needs F sharp to sound right. G A B C D E F# G.', H({ cam: 'handsR', play: { bpm: 66, pos: { R: 'G4' }, rh: 'G4.1 A4.2 B4.3 C5.1 D5.2 E5.3 F#5.4 G5.5*2', lead: 0.5 }, marks: [{ t: 'keys', keys: ['F#5'], c: C.red, amt: 0.9 }] })),
  ] }),

  base({ id: 'pedal', title: 'The sustain pedal (advanced)', blurb: 'Only for later. Not every keyboard has a pedal, and young children can skip it for a long time.' }, { actors: pick('A'), steps: [
    S('Right foot, heel on the floor', 'The sustain pedal on the right lets notes ring on after you lift your fingers. Keep the heel on the floor and press with the front of the foot.', { cam: 'feet', hold: 2.6, A: { pose: 'sitPedalDown' }, play: { pos: CP } }),
    S('Down after the chord, up before the next', 'Play the chord, then press the pedal, then change chord and lift as you land. Listen: it should sound clean, not muddy. A teacher can show this far better than a screen.', H({ cam: 'side', A: { pose: 'sitPedalDown' }, play: { bpm: 56, pos: { R: 'C4' }, rh: 'C4.1+E4.3+G4.5*4 F4.1+A4.3+C5.5*4', ped: [[0.2, 3.8], [4.2, 7.8]], lead: 0.6 } })),
  ] }),

  base({ id: 'warmup', title: 'Warm-up for hands', blurb: 'Shake, stretch, then slow five-finger patterns. A minute every day keeps hands loose.' }, { steps: [
    S('Shake it out', 'Shake both hands loosely, like flicking water off your fingers. Roll the shoulders back.', { cam: { at: [0, 0.95, -0.15], d: 1.5, az: 125, el: 14 }, hold: 3.4, A: { pose: 'shake' } }),
    S('Stretch and open', 'Open the hands wide, count to five, then relax. Never force a stretch; stop if it hurts.', { cam: { at: [0, 0.8, -0.4], d: 0.9, az: 158, el: 34 }, hold: 6, A: { pose: 'openHands' } }),
    S('Five-finger roll', 'Play the five notes up and down slowly, hands separate then together, soft and even.', H({ play: { bpm: 72, pos: CP, rh: 'C4.1 D4.2 E4.3 F4.4 G4.5 F4.4 E4.3 D4.2 C4.1*2', lh: 'C3.5 D3.4 E3.3 F3.2 G3.1 F3.2 E3.3 D3.4 C3.5*2', lead: 0.5 } })),
  ] }),

  base({ id: 'practice', title: 'How to practise', blurb: 'Slow, small pieces, loop the hard bar, then speed up. Ten minutes beats an hour once a week.' }, { steps: [
    S('Slow is fast', 'Play it at half speed. If you cannot play it slowly, you cannot play it fast. Use the tempo control.', H({ play: { bpm: 56, pos: CP, rh: 'E4.3 D4.2 C4.1 D4.2 E4.3 E4.3 E4.3*2', lead: 0.6 } })),
    S('Loop the tricky bar', 'Pick one bar that goes wrong and repeat it five times in a row. Turn on Loop this bar.', H({ play: { bpm: 56, pos: CP, rh: 'D4.2 D4.2 D4.2*2', lead: 0.6 } })),
    S('Then join the parts', 'Join the small piece to the next bar. Slowly build a whole line, then the whole tune.', H({ play: { bpm: 64, pos: CP, rh: 'E4.3 D4.2 C4.1 D4.2 E4.3 E4.3 E4.3*2 D4.2 D4.2 D4.2*2 E4.3 G4.5 G4.5*2', lead: 0.6 } })),
    S('End with a favourite', 'Finish each practice by playing something you love. Smile. Come back tomorrow.', H({ play: { bpm: 84, pos: { R: 'C4' }, rh: 'E4.3 E4.3 F4.4 G4.5 G4.5 F4.4 E4.3 D4.2', lead: 0.6 } })),
  ] }),

  { id: 'parent', title: 'Parent beside the child', cam: 'parent', blurb: 'Where to sit, what to look at, and what to say.', actors: pick('A', 'P'), init: { A: { pose: 'sitReady', ik: '' }, P: { pose: 'sitBeside', x: 0.7, z: 0.12 } }, steps: [
    S('Sit to the side and behind', 'Sit slightly behind and to one side, where you can see the hands and the screen. Do not hover over them.', { cam: 'parent', hold: 2.6, A: { pose: 'sitReady' }, P: { pose: 'sitBeside', x: 0.7, z: 0.12 }, play: { pos: CP } }),
    S('Watch for three things', 'Back tall, wrists level, fingers curved. Say what you see: "I like how round your fingers are".', { cam: 'parent', A: { pose: 'sitReady' }, P: { pose: 'point', x: 0.7, z: 0.12 }, play: { bpm: 64, pos: CP, rh: 'C4.1 D4.2 E4.3 F4.4 G4.5*2', lead: 0.6 } }),
    S('Praise effort, then fix one thing', 'Pick one small thing to fix per attempt. A teacher can correct what a screen cannot, so book a few lessons if you can.', { cam: 'parent', hold: 2.4, A: { pose: 'sitReady' }, P: { pose: 'thumbsUp', x: 0.7, z: 0.12 }, play: { pos: CP } }),
  ] },

  { id: 'small', title: 'Small space set-up', cam: 'room', blurb: 'A keyboard on a desk or stand in a flat, with a small stool and a clear space for the feet.', venue: 'small', actors: pick('A'), init: { A: { pose: 'sitReady', ik: '' } }, steps: [
    S('A corner is enough', 'A narrow keyboard, a desk or X-stand, and a stool tucked away after practice. Keep the keyboard height so the forearms are level.', { cam: { at: [0, 0.8, -0.3], d: 2.4, az: 18, el: 20 }, hold: 3, A: { pose: 'sitReady' }, play: { pos: CP } }),
    S('Quiet practice', 'Headphones or a volume knob keep neighbours happy. Keep the volume low enough to hear yourself and speak.', { cam: 'hands', A: { pose: 'sitReady' }, play: { bpm: 70, pos: CP, rh: 'E4.3 D4.2 C4.1 D4.2 E4.3*2', lead: 0.5 } }),
  ] },
];
