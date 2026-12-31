// Song sheets for the tunes the guitar lessons teach. Every tune is public domain (old folk, hymn, nursery or classical),
// or was written for this tool (Sunrise Strum). Melodies are given as note names in the key of C, so a child can sing the
// tune and find the notes on the fretboard; the 3D lessons show where the fingers go.
// Chord names must exist in chords.js (checked by tests/songs.mjs).

export const SONGS = [
  {
    id: 'twinkle', title: 'Twinkle, Twinkle, Little Star', source: 'Old French tune, public domain',
    level: 'Beginner', key: 'C', chords: ['C', 'G', 'Am'], strum: 'One strum a beat, down.',
    tune: 'C C G G A A G | F F E E D D C | G G F F E E D | G G F F E E D | C C G G A A G | F F E E D D C',
    lines: [
      { c: 'C', t: 'Twinkle, twinkle, little star,' }, { c: 'G', t: 'How I wonder what you are.' },
      { c: 'C', t: 'Up above the world so high,' }, { c: 'G', t: 'Like a diamond in the sky.' },
    ],
    tip: 'Sing the words, then play the tune on the thick strings. Count four beats per line.',
  },
  {
    id: 'lamb', title: 'Mary Had a Little Lamb', source: 'Nursery rhyme, public domain',
    level: 'Beginner', key: 'C', chords: ['C', 'G'], strum: 'One strum a beat.',
    tune: 'E D C D E E E | D D D | E G G | E D C D E E E | E D D E D C',
    lines: [
      { c: 'C', t: 'Mary had a little lamb,' }, { c: 'G', t: 'little lamb, little lamb.' },
      { c: 'C', t: 'Mary had a little lamb,' }, { c: 'G', t: 'its fleece was white as snow.' },
    ],
    tip: 'The three long notes on "lamb, lamb, lamb" are the hardest. Hold them for four beats each.',
  },
  {
    id: 'hotcross', title: 'Hot Cross Buns', source: 'Nursery rhyme, public domain',
    level: 'Beginner', key: 'C', chords: ['C', 'G'], strum: 'Two strums a bar: down, down.',
    tune: 'E D C | E D C | C C C C D D D D | E D C',
    lines: [
      { c: 'C', t: 'Hot cross buns, hot cross buns,' }, { c: 'G', t: 'one a penny, two a penny,' },
      { c: 'C', t: 'hot cross buns.' },
    ],
    tip: 'The quick notes are a bar of four. Keep the beat even; the long notes are the rest.',
  },
  {
    id: 'jingle', title: 'Jingle Bells (chorus)', source: 'Written 1857, public domain',
    level: 'Beginner', key: 'C', chords: ['C', 'G'], strum: 'Down strums on the beat.',
    tune: 'E E E | E E E | E G C D E',
    lines: [
      { c: 'C', t: 'Jingle bells, jingle bells,' }, { c: 'G', t: 'jingle all the way.' },
      { c: 'C', t: 'Oh what fun it is to ride' }, { c: 'G', t: 'in a one-horse open sleigh.' },
    ],
    tip: 'Sing it loud and bright. The last line goes up to the high note, then home.',
  },
  {
    id: 'ode', title: 'Ode to Joy (first line)', source: 'Beethoven, public domain',
    level: 'Beginner', key: 'C', chords: ['C', 'G'], strum: 'Play the tune; no chords needed.',
    tune: 'E E F G | G F E D | C C D E | E D D',
    lines: [{ t: 'The tune only. Play it on the two thin strings, one note a beat.' }],
    tip: 'Play the first line slowly, then the whole melody with the metronome at 88.',
  },
  {
    id: 'susanna', title: 'Oh! Susanna (chorus)', source: 'Stephen Foster, 1848, public domain',
    level: 'Intermediate', key: 'C', chords: ['C', 'G'], strum: 'Four down strokes a bar, one chord a bar.',
    tune: '',
    lines: [
      { c: 'C', t: 'Oh! Susanna, oh don\'t you cry for me,' }, { c: 'G', t: 'for I come from Alabama' },
      { c: 'C', t: 'with my banjo on my knee.' }, { c: 'G', t: '' },
    ],
    tip: 'Sing the words while you change chords: C for the first bar, G for the second.',
  },
  {
    id: 'amazing', title: 'Amazing Grace (first verse)', source: 'Hymn, 1779, public domain',
    level: 'Intermediate', key: 'G', chords: ['G', 'C', 'D', 'Em'], strum: 'Slow: one strum a beat, gentle.',
    tune: '',
    lines: [
      { c: 'G', t: 'Amazing grace, how sweet the sound' }, { c: 'C', t: 'that saved a wretch like me.' },
      { c: 'G', t: 'I once was lost, but now am found,' }, { c: 'D', t: 'was blind but now I see.' },
    ],
    tip: 'A simple chord guide. Take it slowly and breathe at the end of each line.',
  },
  {
    id: 'scarborough', title: 'Scarborough Fair (first verse)', source: 'English traditional, public domain',
    level: 'Intermediate', key: 'Am', chords: ['Am', 'G', 'D', 'Em'], strum: 'Waltz: count three, strum on beat 1.',
    tune: '',
    lines: [
      { c: 'Am', t: 'Are you going to Scarborough Fair?' }, { c: 'G', t: 'Parsley, sage, rosemary and thyme.' },
      { c: 'Am', t: 'Remember me to one who lives there,' }, { c: 'G', t: 'for once she was a true love of mine.' },
    ],
    tip: 'A slow waltz: count one-two-three. Hum the tune first, then play the chords under it.',
  },
  {
    id: 'sunrise', title: 'Sunrise Strum (written for this tool)', source: 'Written for this tool',
    level: 'Intermediate', key: 'Em', chords: ['Em', 'Am', 'D'], strum: 'The everyday pattern: down, down-up, up-down-up.',
    tune: '',
    lines: [
      { c: 'Em', t: 'Bar 1: Em, the pattern' }, { c: 'Am', t: 'Bar 2: Am, the pattern' },
      { c: 'D', t: 'Bar 3: D, the pattern' }, { c: 'Em', t: 'Bar 4: Em, let it ring' },
    ],
    tip: 'Play it twice. Count in, keep the arm moving, and let the last chord ring.',
  },
];
