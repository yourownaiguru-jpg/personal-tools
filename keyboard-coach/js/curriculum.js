// The year plan: 52 weeks, two sessions a week (104 sessions of about 40 minutes), plus a 10-minute card on other days.
// Session = warm-up (5) + three blocks (10 each) + cool-down (5). Session A is new skill and technique; B is songs, reading, rhythm and play.

export const PHASES = [
  { n: 1, name: 'First notes', weeks: [1, 13], tag: 'Keys, posture, finger numbers, first songs', blurb: 'Meet the keyboard, sit well, name the keys, use all five fingers and play a first song.' },
  { n: 2, name: 'Scales and chords', weeks: [14, 26], tag: 'Scales, thumb-under, chords, left hand', blurb: 'Play the C major scale, make C F G Am chords, and give the left hand its job.' },
  { n: 3, name: 'Reading and sharps', weeks: [27, 39], tag: 'Black keys, G major, reading, ear', blurb: 'Meet sharps and flats, read with both hands, play in a new key and train the ear.' },
  { n: 4, name: 'Making music', weeks: [40, 52], tag: 'Feel, pedal, sight-reading, concert', blurb: 'Shape the sound, try the pedal, compose, accompany a singer and play a family concert.' },
];

export const LEVELS = [
  { id: 'beginner', name: 'Beginner', weeks: [1, 13], blurb: 'New to the keyboard. Posture, the keys, finger numbers, C position and first songs.', who: 'Has never played, or can find a few notes.' },
  { id: 'intermediate', name: 'Intermediate', weeks: [14, 39], blurb: 'Reads a little, plays C position songs. Scales, chords, left hand, black keys and G major.', who: 'Knows middle C, plays five-finger tunes with one hand.' },
  { id: 'advanced', name: 'Advanced', weeks: [40, 52], blurb: 'Plays with both hands, reads simple music. Feel, pedal, sight-reading, composing and a concert.', who: 'Plays scales and chords with both hands and reads simple pieces.' },
];
export const levelOfWeek = (n) => (n <= 13 ? 'beginner' : n <= 39 ? 'intermediate' : 'advanced');
export const levelStartWeek = (id) => LEVELS.find((l) => l.id === id).weeks[0];

const WARM = ['d-shake', 'd-hands', 'd-posture', 'd-breathe', 'd-fingerlift', 'd-walk', 'd-armweight', 'd-bubble', 'd-wrist', 'd-stretch'];
const COOL = ['d-cool', 'd-bow', 'd-stretch', 'd-tidy'];
const MINS = [5, 10, 10, 10, 5];

// n, theme, goal, scene, parent tip, A mains, B mains
const ROWS = [
  [1, 'Meet the keyboard', 'Find groups of two and three black keys and name the C keys.', 'keys', 'Keep it playful. Let your child press every key and listen. Curiosity first.', 'd-meet d-findc d-highlow', 'd-names d-ear2 d-fun'],
  [2, 'Sit tall, sit right', 'Sit with a tall back, soft shoulders, level forearms and flat feet.', 'sit', 'Check posture from the side, not from above. Say one thing at a time.', 'd-sit d-height d-roundhand', 'd-roundhand d-highlow d-names'],
  [3, 'Hand shape', 'Rest round fingers on five white keys and play with fingertips.', 'hands', 'Look at the little bridges the fingers make. Praise a curved finger.', 'd-roundhand d-numbers d-colours', 'd-touchtest d-numbers d-beat'],
  [4, 'Finger numbers', 'Know thumb is 1 and little finger is 5, on both hands.', 'fingers', 'Call out numbers like a game. Let the child call them to you.', 'd-numbers d-colours d-findc', 'd-numbers d-beat d-copycat'],
  [5, 'Middle C and C position', 'Find middle C and play C D E F G with the right hand.', 'middlec', 'Say the note names with your child. You can learn alongside them.', 'd-findc d-numbers d-names', 'd-names d-sing d-copycat'],
  [6, 'First song: Hot Cross Buns', 'Play Hot Cross Buns with fingers 3 2 1.', 'hotcross', 'Sing the words together; a known song is easier to play.', 'd-hotcross d-beat d-clap', 'd-hotcross d-halfnote d-echo'],
  [7, 'Five fingers, both hands', 'Play five notes with each hand and take turns.', 'fivefinger', 'Switch roles: your child can be the teacher for one minute.', 'd-ht3 d-names d-mary', 'd-mary d-ht2 d-copycat'],
  [8, 'Loud, soft, smooth, bouncy', 'Control the sound with arm weight: soft, loud, smooth and bouncy.', 'touch', 'Ask "which one sounds like a tiptoe, which like a stomp?"', 'd-touchtest d-legato d-stac', 'd-dyn d-mary d-echo'],
  [9, 'Beat and note values', 'Keep a steady beat and play quarter, half and whole notes.', 'rhythm', 'Clap and count first. Rhythm is felt in the body before the fingers.', 'd-beat d-halfnote d-whole', 'd-eighths d-rests d-clap'],
  [10, 'Reading the staff', 'Name the lines, spaces and middle C on the page.', 'reading', 'Do not expect speed. Reading is a new language; ten minutes is plenty.', 'd-staff d-midc d-flash', 'd-treble d-faceline d-readsong'],
  [11, 'Reading songs', 'Read short lines and say the finger numbers before playing.', 'reading', 'Cover the keys with a cloth for one minute to encourage looking at the page.', 'd-readsong d-readsteps d-flash', 'd-mary d-hotcross d-sightread'],
  [12, 'Ode to Joy', 'Play Ode to Joy with the right hand.', 'ode', 'Loop the hard bar rather than playing the whole song again and again.', 'd-ode d-loopbar d-slow', 'd-ode d-dyn d-songmix'],
  [13, 'Check-up 1 and a mini concert', 'Show what you know: posture, finger numbers, C position, a song.', 'practice', 'Make it a party: invite a grandparent or a friend to listen.', 'd-checkup d-record d-memory', 'd-songmix d-birthday d-fun'],
  [14, 'C major scale', 'Play C to C with the right hand, thumb under after finger 3.', 'cscale', 'Count out loud. The thumb-under move needs slow, relaxed repetition.', 'd-scale1 d-thumb d-flash', 'd-scale1 d-readsong d-rests'],
  [15, 'Left-hand scale', 'Play the C scale with the left hand.', 'cscale', 'The left hand is often weaker: praise its progress warmly.', 'd-scaleL d-thumb d-scale1', 'd-scaleL d-legato d-mary'],
  [16, 'Twinkle, Twinkle', 'Play Twinkle with the right hand and left-hand C and G.', 'twinkle', 'Hum the song; it is easier to feel the shape.', 'd-twinkle d-lh1 d-loopbar', 'd-twinkle d-lh2 d-slow'],
  [17, 'Left-hand patterns', 'Play a steady left-hand beat and a broken chord.', 'lefthand', 'Ask the left hand to be a steady drummer: quiet but sure.', 'd-lh1 d-lh2 d-ht1', 'd-lh3 d-ht1 d-twinkle'],
  [18, 'Hands together', 'Right hand tune, left hand helper, at half speed.', 'together', 'It is normal to feel clumsy. Slow is the secret.', 'd-ht1 d-ht2 d-ht3', 'd-ht4 d-lh2 d-ode'],
  [19, 'The C chord', 'Play C E G together and as a broken chord.', 'chords', 'Describe how it sounds: happy, sunny, bright.', 'd-chordC d-arpeggio d-major', 'd-chordC d-chordG d-clap'],
  [20, 'F and G chords', 'Play F A C and G B D with fingers 1 3 5.', 'chords', 'Same shape, new place. Say "same shape" as you move.', 'd-chordF d-chordG d-chordC', 'd-change d-lh3 d-hotcross'],
  [21, 'A minor chord', 'Play A C E and hear how minor sounds darker.', 'chords', 'Ask "happy or sad?" and accept any answer, then explain.', 'd-chordAm d-major d-chordC', 'd-chord4 d-lh1 d-ear2'],
  [22, 'Chord changes', 'Change between C, F and G without a gap.', 'changes', 'Lift, move, land. Clap the beat for your child.', 'd-change d-chord4 d-loopbar', 'd-change d-lh2 d-playalong'],
  [23, 'Jingle Bells', 'Play the chorus of Jingle Bells.', 'jingle', 'A fun song for the season. Keep the tempo slow until it is steady.', 'd-jingle d-eighths d-loopbar', 'd-jingle d-lh1 d-slow'],
  [24, 'Two-octave scale', 'Play the C scale for two octaves, one hand at a time.', 'cscale2', 'Slow and even is better than fast and bumpy.', 'd-scale2 d-thumb d-contrary', 'd-scale2 d-scaleL d-legato'],
  [25, 'Chords and tunes', 'Accompany a tune with simple chords.', 'changes', 'Sing along. The child plays chords, you sing or hum the melody.', 'd-chord4 d-twinkle d-lh2', 'd-chord4 d-ode d-lh3'],
  [26, 'Check-up 2 and a concert', 'Show scales, chords, a two-hand song.', 'practice', 'Record the playing. In six months you can compare.', 'd-checkup d-record d-memory', 'd-songmix d-birthday d-playalong'],
  [27, 'Sharps and flats', 'Find black keys and name them with sharps and flats.', 'blacks', 'Black keys feel special; let your child explore them.', 'd-blacks d-sharp d-chromatic', 'd-sharp d-blacks d-key'],
  [28, 'G major scale', 'Play G major with one sharp (F sharp).', 'blacks', 'Only one black key to remember: F sharp.', 'd-gscale d-key d-sharp', 'd-gscale d-readsong d-ode'],
  [29, 'Waltz time', 'Count three beats in a bar and play with a strong first beat.', 'rhythm', 'Sway as you count. 1 2 3, 1 2 3.', 'd-waltz d-halfnote d-eighths', 'd-waltz d-lh2 d-clap'],
  [30, 'A pentatonic tune', 'Play and invent tunes using five notes: C D E G A.', 'raag', 'Five-note scales always sound pleasant, so improvise without fear.', 'd-raag d-drone d-compose', 'd-compose d-raag d-lh1'],
  [31, 'Reading with both hands', 'Read the treble and bass staves.', 'reading', 'Look together at the strip: which staff is the right hand?', 'd-treble d-readsong d-sightread', 'd-readsteps d-flash d-ht4'],
  [32, 'Songs with chords', 'Play a tune with a chord loop underneath.', 'changes', 'The loop C Am F G fits dozens of songs. Try humming one.', 'd-chord4 d-lh3 d-twinkle', 'd-chord4 d-jingle d-songmix'],
  [33, 'Dynamics', 'Shape a tune with soft, loud and growing sound.', 'touch', 'Ask what story the music tells. Then play that story.', 'd-dyn d-legato d-stac', 'd-dyn d-ode d-record'],
  [34, 'Slow, then fast', 'Use tempo and loop to speed up safely.', 'practice', 'If it breaks, go back one step in speed. Never speed past comfort.', 'd-slow d-loopbar d-tempo', 'd-tempo d-ode d-memory'],
  [35, 'Ear training', 'Hear high and low, same and different, major and minor.', 'keys', 'Play the games with eyes closed. Make it a game with points.', 'd-highlow d-ear2 d-sing', 'd-copycat d-major d-compose'],
  [36, 'A two-hand song', 'Play a two-hand song at a calm tempo.', 'together', 'Praise calm repetition over speed.', 'd-ht4 d-lh2 d-twinkle', 'd-ht4 d-ode d-slow'],
  [37, 'Mirror hands', 'Play scales and patterns in contrary motion.', 'fivefinger', 'It feels magical when both thumbs meet. Enjoy it.', 'd-ht2 d-contrary d-scale1', 'd-contrary d-ht3 d-scaleL'],
  [38, 'Prepare a concert', 'Choose three pieces and polish them.', 'practice', 'Let your child choose the pieces. Ownership increases motivation.', 'd-memory d-songmix d-loopbar', 'd-songmix d-record d-playalong'],
  [39, 'Check-up 3 and a concert', 'Show reading, G major, chords and a song.', 'practice', 'Celebrate. This is the end of the Intermediate level.', 'd-checkup d-record d-memory', 'd-songmix d-birthday d-playalong'],
  [40, 'Playing with feel', 'Use dynamics and touch to make music sound alive.', 'touch', 'Ask how the music feels, not only whether it is right.', 'd-dyn d-legato d-ode', 'd-dyn d-twinkle d-record'],
  [41, 'G major songs', 'Play a simple song in G major.', 'blacks', 'One sharp, a new sound. Listen to how the colour changes.', 'd-gscale d-key d-ode', 'd-gscale d-sharp d-songmix'],
  [42, 'Left-hand freedom', 'Play fifths, broken chords and a walking bass.', 'lefthand', 'Let the left hand lead for a while; your child may enjoy it.', 'd-lh2 d-lh3 d-lh4', 'd-lh4 d-chord4 d-ht4'],
  [43, 'The pedal (optional)', 'Try the sustain pedal with a clean change, if the keyboard has one.', 'pedal', 'Pedal is optional. A teacher can show it far better than a screen. Skip it if there is no pedal.', 'd-ped d-chordC d-chord4', 'd-ped d-change d-record'],
  [44, 'Scales, both hands', 'Play the C scale with both hands, an octave apart.', 'cscale2', 'Start with one octave. Count in 4.', 'd-contrary d-scale2 d-scaleL', 'd-scale2 d-legato d-tempo'],
  [45, 'Sight-reading', 'Read a new line and play without stopping.', 'reading', 'Keep going even with a wrong note: the beat comes first.', 'd-sightread d-readsteps d-flash', 'd-sightread d-readsong d-treble'],
  [46, 'Two keys', 'Play songs in C and in G.', 'blacks', 'Notice which key feels brighter.', 'd-gscale d-key d-jingle', 'd-ode d-chord4 d-sightread'],
  [47, 'Compose', 'Write and play a short original tune.', 'raag', 'Ask your child to name the piece and to tell you the story.', 'd-compose d-drone d-raag', 'd-compose d-chord4 d-record'],
  [48, 'Accompany a singer', 'Play chords while someone sings.', 'changes', 'You sing, they play chords. A great family moment.', 'd-chord4 d-lh2 d-sing', 'd-chord4 d-lh3 d-songmix'],
  [49, 'Play from memory', 'Play three pieces without the music.', 'practice', 'Memory comes from short, calm repetition.', 'd-memory d-loopbar d-slow', 'd-memory d-songmix d-playalong'],
  [50, 'Concert preparation', 'Polish a short programme of favourite pieces.', 'practice', 'Practise the bow and the first note too.', 'd-memory d-loopbar d-tempo', 'd-songmix d-record d-playalong'],
  [51, 'Family concert', 'Play a short programme for the family.', 'practice', 'Keep it small, warm and supportive. No scores, only claps.', 'd-songmix d-birthday d-record', 'd-birthday d-songmix d-fun'],
  [52, 'Check-up 4 and the next step', 'Show everything. Decide what to learn next, maybe with a teacher.', 'practice', 'If your child loves it, a teacher can take them further. The next step is yours to choose.', 'd-checkup d-record d-memory', 'd-songmix d-birthday d-fun'],
];

function session(w, i, mains) {
  const ids = [WARM[(w * 2 + i) % WARM.length], ...mains.split(' '), COOL[(w + i) % COOL.length]];
  return ids.map((id, k) => ({ id, mins: MINS[k] }));
}
export const WEEKS = ROWS.map(([n, theme, goal, scene, tip, a, b]) => ({
  n, theme, goal, scene, tip, level: levelOfWeek(n),
  ...([13, 26, 39, 52].includes(n) ? { checkup: [13, 26, 39, 52].indexOf(n) + 1 } : {}),
  sessions: [a, b].map((m, i) => ({ id: n + 'ab'[i], level: levelOfWeek(n), blocks: session(n, i, m) })),
}));

export const CHECKUPS = {
  1: ['Sits tall with feet flat and relaxed shoulders', 'Finds and names middle C and the C keys', 'Says finger numbers 1 to 5 on both hands', 'Plays C D E F G up and down with the right hand', 'Plays Hot Cross Buns and Ode to Joy', 'Keeps a steady beat for 8 beats', 'Names the lines and spaces of the treble staff'],
  2: ['Plays the C major scale (one octave) with the right hand with thumb under', 'Plays the left-hand scale with the correct fingers', 'Plays C, F, G chords with 1 3 5', 'Changes chords without breaking the beat', 'Plays Twinkle with a left-hand accompaniment', 'Plays loud, soft, smooth and bouncy on request', 'Reads a short line with both hands'],
  3: ['Names sharps and flats and finds C sharp, F sharp', 'Plays G major (one octave)', 'Plays a tune in 3/4 time with a strong first beat', 'Reads the treble and bass staves for simple pieces', 'Plays a two-hand song at a calm tempo', 'Tells high from low and major from minor by ear', 'Invents a four-bar tune using five notes'],
  4: ['Plays a piece with dynamics and a clear shape', 'Plays two-octave C scale with each hand', 'Plays four chords as an accompaniment to a song', 'Sight-reads a new four-bar line without stopping', 'Plays three pieces from memory', 'Performs a short concert for the family', 'Knows how to practise: slow, loop, join'],
};

export function sessionMinutes(session) { return session.blocks.reduce((a, b) => a + b.mins, 0); }

// A shorter version (25 minutes): warm-up (4), the first main block (10), the last main block (7), cool-down (4).
export function shortVersion(session, DRILLS) {
  const kind = (b) => DRILLS[b.id].kind;
  const mains = session.blocks.filter((b) => kind(b) !== 'warmup' && kind(b) !== 'cooldown');
  const pick = mains.length > 1 ? [mains[0], mains[mains.length - 1]] : mains;
  return [
    ...session.blocks.filter((b) => kind(b) === 'warmup').map((b) => ({ id: b.id, mins: 4 })),
    ...pick.map((b, k) => ({ id: b.id, mins: k === 0 ? 10 : 7 })),
    ...session.blocks.filter((b) => kind(b) === 'cooldown').map((b) => ({ id: b.id, mins: 4 })),
  ];
}

// The 10-minute daily card: hands warm-up (2) + the first skill of session A (3) + the first skill of session B (3) + play for fun (2).
export function dailyCard(week) {
  const first = (s) => s.blocks[1].id;
  return [{ id: 'd-hands', mins: 2 }, { id: first(week.sessions[0]), mins: 3 }, { id: first(week.sessions[1]), mins: 3 }, { id: 'd-fun', mins: 2 }];
}
