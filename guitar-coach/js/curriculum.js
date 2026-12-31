// The 52-week plan. Two sessions a week of about 40 minutes (warm-up 5, three drills of 10, cool-down 5), plus a 10-minute daily practice card
// for the other days. Levels: beginner weeks 1-13, intermediate 14-39, advanced 40-52. Check-ups at weeks 13, 26, 39 and 52.
export const PHASES = [
  { n: 1, name: 'First sounds', weeks: [1, 13], blurb: 'Sit, hold, tune, pick, press and play your first notes, one chord and a first tune.' },
  { n: 2, name: 'Chords and songs', weeks: [14, 26], blurb: 'Seven chords, changing between them, a strumming pattern and a few songs.' },
  { n: 3, name: 'Rhythm and riffs', weeks: [27, 39], blurb: 'Fingerpicking, a scale to improvise on, hammer-ons, the blues and playing with others.' },
  { n: 4, name: 'Making music', weeks: [40, 52], blurb: 'Barre shapes, faster changes, playing from memory, composing and a family concert.' },
];
export const LEVELS = [
  { id: 'beginner', name: 'Beginner', weeks: [1, 13], who: 'Never played, or just started.', blurb: 'Sitting, holding, tuning, first notes, Em and Am, and your first tunes.' },
  { id: 'intermediate', name: 'Intermediate', weeks: [14, 39], who: 'Can play two chords and a simple tune.', blurb: 'More chords, strumming patterns, changing chords, fingerpicking and the blues.' },
  { id: 'advanced', name: 'Advanced', weeks: [40, 52], who: 'Can play five or more chords and change between them.', blurb: 'Barre shapes, fast changes, memory, composing and performing.' },
];
export const levelOfWeek = (n) => (n <= 13 ? 'beginner' : n <= 39 ? 'intermediate' : 'advanced');
export const levelStartWeek = (id) => LEVELS.find((l) => l.id === id).weeks[0];

const WU = ['wu-shake', 'wu-spider', 'wu-tune', 'wu-open', 'wu-clap', 'wu-mutestrum', 'wu-lift'];
const WU_EARLY = ['wu-shake', 'wu-clap', 'wu-open', 'wu-mutestrum'];
const CD = ['cd-slow', 'cd-stretch', 'cd-listen', 'cd-journal', 'cd-pack'];
const b = (id, mins) => ({ id, mins });
function session(n, i, mains) {
  const pool = n <= 3 ? WU_EARLY : WU;
  return { id: n + 'ab'[i], level: levelOfWeek(n), blocks: [b(pool[(2 * n + i) % pool.length], 5), ...mains.map((m) => b(m, 10)), b(CD[(n + i) % CD.length], 5)] };
}
// W(week, theme, goal, scene, tip, [3 drills for session A], [3 for session B], [2 for the daily card], checkup?)
const W = (n, theme, goal, scene, tip, A, B, daily, checkup) => ({
  n, theme, goal, scene, tip, level: levelOfWeek(n),
  sessions: [session(n, 0, A), session(n, 1, B)], daily: daily.map((d) => b(d, 5)), ...(checkup ? { checkup } : {}),
});

export const WEEKS = [
  W(1, 'Meet your guitar', 'Sit well, hold the guitar and name the six strings.', 'meet', 'Let your child choose where to sit and put a name on the guitar. Ownership makes practice easier.', ['sit', 'hold', 'names'], ['pickgrip', 'downstroke', 'namegame'], ['sit', 'names']),
  W(2, 'Strings and the pick', 'Hold the pick and play clean down-strokes on any string.', 'pick', 'Count the beat out loud with your child. You do not need to play.', ['names', 'downstroke', 'namegame'], ['hold', 'pickgrip', 'rh-clap'], ['downstroke', 'namegame']),
  W(3, 'The fretting hand', 'Press a note just behind the fret with a curved finger.', 'hand', 'Look at the fingertips from the front: are they curved and close to the fret?', ['thumb', 'press', 'curve'], ['press', 'curve', 'rh-count'], ['press', 'curve']),
  W(4, 'First notes: B C D', 'Play B, C and D on string 2 with the right fingers.', 'notes', 'Ask: "Did every note ring?" before moving on.', ['bcd', 'thumb', 'rh-count'], ['bcd', 'efg', 'namegame'], ['bcd', 'efg']),
  W(5, 'E, F, G and a first tune', 'Play E, F and G on string 1 and a simple tune.', 'notes', 'Sing the tune together. It helps the fingers remember.', ['efg', 'bcd', 'rh-metro'], ['efg', 'so-lamb', 'rh-clap'], ['efg', 'so-lamb']),
  W(6, 'Em: your first chord', 'Make Em with two fingers and strum six strings that ring.', 'em', 'A dull string means a finger is touching it. Find it together.', ['em', 'chordcheck', 'st-down'], ['em', 'st-down', 'gm-freeze'], ['em', 'st-down']),
  W(7, 'Tab and the C scale', 'Read a line of tab and play the C major scale going up.', 'tab', 'The tab strip scrolls with the music. Point at the current note.', ['tabread', 'cscale', 'rh-metro'], ['cscale', 'tabwrite', 'cdown'], ['cscale', 'tabread']),
  W(8, 'Am chord', 'Make Am and change between Em and Am slowly.', 'am', 'Count 1 2 3 4 and change on the next 1. It is fine to take a whole bar.', ['am', 'chordcheck', 'st-down'], ['am', 'ch-emam', 'gm-freeze'], ['am', 'ch-emam']),
  W(9, 'Ode to Joy', 'Play Ode to Joy on strings 1 and 2.', 'ode', 'Play it slowly. Speed comes by itself after many calm tries.', ['so-ode', 'efg', 'rh-count'], ['so-ode', 'so-hotcross', 'rh-metro'], ['so-ode', 'efg']),
  W(10, 'D chord', 'Make D and change between Am and D.', 'd', 'Small gaps between fingers help the strings ring. Check each string.', ['d', 'chordcheck', 'st-down'], ['d', 'ch-amd', 'gm-echo'], ['d', 'ch-amd']),
  W(11, 'Strumming down and up', 'Strum down and up in a steady swing on Em.', 'strum', 'Swing your own arm in the air with your child, to feel the pendulum.', ['st-downup', 'st-down', 'rh-eighths'], ['st-downup', 'em', 'st-dyn'], ['st-downup', 'em']),
  W(12, 'Twinkle, Twinkle', 'Play Twinkle, Twinkle on the thick strings.', 'twinkle', 'Name each note as you point. It builds the map of the fretboard.', ['so-twinkle', 'cscale', 'rh-metro'], ['so-twinkle', 'so-lamb', 'gm-compose'], ['so-twinkle', 'so-lamb']),
  W(13, 'Check-up 1: Beginner', 'Show what you can do: the Em and Am chords and a first tune.', 'sunrise', 'Be a proud audience. Clap at the end, even if there are slips.', ['ch-emam', 'ch-amd', 'st-pat'], ['so-ode', 'rev-check', 'gm-concert'], ['ch-emam', 'so-ode'], 13),

  W(14, 'A and E chords', 'Make A and E and change between them.', 'ae', 'Three fingers in a row can crowd the strings. Slow down and arch the fingers.', ['a', 'e', 'chordcheck'], ['ch-ae', 'ch-da', 'st-down'], ['a', 'ch-ae']),
  W(15, 'C chord', 'Make C and change between C and Am.', 'cg', 'The stretch is big for small hands. A few minutes each day is better than one long try.', ['c', 'chordcheck', 'st-down'], ['c', 'ch-cam', 'chordsnap'], ['c', 'ch-cam']),
  W(16, 'G chord', 'Make G and change between C and G.', 'cg', 'If the hand aches, stop and shake it out. Calluses take weeks.', ['g', 'chordcheck', 'st-down'], ['g', 'ch-cg', 'ch-gd'], ['g', 'ch-cg']),
  W(17, 'Chord changes', 'Change between chords with all the fingers together.', 'change', 'Call the next chord name a beat before the change. Naming helps.', ['ch-lift', 'ch-anchor', 'ch-emam'], ['ch-four', 'ch-minute', 'silent'], ['ch-four', 'ch-lift']),
  W(18, 'The everyday strumming pattern', 'Play down, down-up, up-down-up on one chord.', 'strum', 'Say the pattern out loud: "1, 2 and, and 4 and".', ['st-pat', 'st-downup', 'rh-metro'], ['st-pat', 'ch-emam', 'gm-echo'], ['st-pat', 'st-downup']),
  W(19, 'Sunrise Strum', 'Play the whole piece: Em, Am, D, Em with the pattern.', 'sunrise', 'Play along with the lesson at slow speed first.', ['so-sunrise', 'st-pat', 'ch-four'], ['so-sunrise', 'so-play', 'st-accent'], ['so-sunrise', 'ch-four']),
  W(20, 'Rhythm and rests', 'Count rests and eighth notes while playing.', 'rhythm', 'Clap the rhythm with your child before playing it.', ['rh-rests', 'rh-eighths', 'rh-echo'], ['st-accent', 'st-mute', 'rh-metro'], ['rh-rests', 'st-accent']),
  W(21, 'Songs with C and G', 'Play Oh! Susanna chords with C and G.', 'cg', 'Sing the song while your child plays. Count the bars together.', ['so-susanna', 'ch-cg', 'st-down'], ['so-susanna', 'ch-cam', 'gm-freeze'], ['so-susanna', 'ch-cg']),
  W(22, 'Dm and little F', 'Learn Dm and little F and change from G to D.', 'd', 'Chords sound new when they sit next to each other. Ask which one sounds happier.', ['dm', 'f1', 'chordcheck'], ['ch-gd', 'chordsnap', 'gm-chordbingo'], ['dm', 'ch-gd']),
  W(23, 'A walking riff', 'Play the riff on the thick strings.', 'riff', 'Clap the beat while your child plays. It feels like a band.', ['so-riff', 'it-palm', 'it-pick'], ['so-riff', 'it-power', 'rh-metro'], ['so-riff', 'it-pick']),
  W(24, 'Loud and soft', 'Play with different volumes on purpose.', 'strum', 'Ask: "What would this sound like if it were a mouse? A lion?"', ['st-dyn', 'it-dyn', 'st-accent'], ['st-mute', 'st-pat', 'gm-freeze'], ['st-dyn', 'st-pat']),
  W(25, 'Folk songs', 'Strum Greensleeves and Scarborough Fair on Am, G and D.', 'am', 'Hum the tunes. Waltzes count in threes.', ['so-greensleeves', 'am', 'ch-emam'], ['so-scarborough', 'ch-amd', 'st-slow'], ['so-greensleeves', 'ch-amd']),
  W(26, 'Check-up 2: Intermediate (part 1)', 'Play Sunrise Strum and a tune with the metronome.', 'sunrise', 'Record how it sounded in words. Next check-up you can compare.', ['ch-four', 'st-pat', 'so-sunrise'], ['rev-check', 'so-ode', 'gm-concert'], ['so-sunrise', 'ch-four'], 26),
  W(27, 'Fingerpicking', 'Pick the strings one at a time over a chord.', 'strum', 'Fingerpicking is quiet and calm. Use it at the end of the day.', ['it-arp', 'it-fp', 'rh-metro'], ['it-fp', 'em', 'chordcheck'], ['it-arp', 'it-fp']),
  W(28, 'The pentatonic box', 'Play five notes and make up a tune.', 'scale', 'There is no wrong note in a made-up tune: ask "do you like it?".', ['it-pent', 'rh-metro', 'it-ear'], ['it-pent', 'gm-improv', 'it-backing'], ['it-pent', 'gm-improv']),
  W(29, 'Hammer-ons and pull-offs', 'Add hammer-ons and pull-offs to a short riff.', 'riff', 'Hammer-ons need a firm tap. Listen for the second note.', ['it-hammer', 'it-pull', 'it-slide'], ['it-hammer', 'so-riff', 'it-palm'], ['it-hammer', 'it-pull']),
  W(30, 'The twelve-bar blues', 'Play the blues form with E and A.', 'riff', 'Count the twelve bars aloud with your child.', ['it-blues', 'it-power', 'rh-metro'], ['it-blues', 'st-mute', 'gm-improv'], ['it-blues', 'st-mute']),
  W(31, 'Reading tab, going further', 'Read a new tab and write your own.', 'tab', 'Swap tabs and play each other\'s music.', ['tabread', 'tabwrite', 'cdown'], ['gm-compose', 'tabread', 'it-staff'], ['tabread', 'gm-compose']),
  W(32, 'Tunes for any occasion', 'Play Saints and Amazing Grace.', 'ode', 'Choose a tune the family likes and play it for them.', ['so-saints', 'so-amazing', 'rh-metro'], ['so-saints', 'it-memory', 'gm-lead'], ['so-saints', 'so-amazing']),
  W(33, 'Ear training', 'Tell high from low and name open strings by ear.', 'strings', 'Close your eyes and guess. It is a good game for the car.', ['it-ear', 'tuneear', 'names'], ['it-ear', 'namegame', 'notebingo'], ['it-ear', 'names']),
  W(34, 'The capo', 'Use a capo and hear the key change.', 'care', 'A capo costs little and gives a new sound for old songs.', ['it-capo', 'ch-four', 'st-pat'], ['it-capo', 'so-sunrise', 'so-susanna'], ['it-capo', 'ch-four']),
  W(35, 'Chord families', 'Find chords that fit together.', 'tab', 'Ask your child to play a favourite chord and find others that fit.', ['it-key', 'ch-gd', 'ch-cg'], ['it-key', 'so-susanna', 'ch-minute'], ['it-key', 'ch-gd']),
  W(36, 'Playing with others', 'Play a duet with a parent or a friend.', 'parent', 'Even clapping together is playing together.', ['so-duet', 'gm-lead', 'rh-echo'], ['so-duet', 'so-play', 'st-accent'], ['so-duet', 'rh-echo']),
  W(37, 'Feeling in the music', 'Play a tune soft, loud and with a swell.', 'strum', 'Ask what story the music tells.', ['it-dyn', 'st-dyn', 'so-sunrise'], ['it-dyn', 'so-amazing', 'it-memory'], ['it-dyn', 'so-sunrise']),
  W(38, 'Preparing to perform', 'Pick a tune and play it from memory.', 'sunrise', 'Perform for a toy, then for a person. Small steps.', ['it-memory', 'so-play', 'rh-metro'], ['so-perform', 'gm-concert', 'st-accent'], ['it-memory', 'so-perform']),
  W(39, 'Check-up 3: Intermediate (part 2)', 'Play a tune from memory and a strummed song.', 'sunrise', 'Celebrate what has changed since week 1.', ['ch-four', 'it-memory', 'so-sunrise'], ['rev-check', 'so-perform', 'gm-concert'], ['so-sunrise', 'it-memory'], 39),

  W(40, 'Barre preparation', 'Lay a finger flat across the strings and get a clear sound.', 'cg', 'Barre needs strength that grows slowly. Never push until it hurts.', ['it-barre', 'f1', 'ch-cg'], ['it-barre', 'chordcheck', 'ch-gd'], ['it-barre', 'f1']),
  W(41, 'Bm and B7', 'Meet two chords that need a stretch.', 'cg', 'Small versions are fine. Teachers can help with the barre.', ['it-bm', 'it-barre', 'chordcheck'], ['it-bm', 'ch-minute', 'silent'], ['it-bm', 'silent']),
  W(42, 'Fingerpicking songs', 'Fingerpick a folk song.', 'strum', 'Quiet playing is hard. Praise the soft sound.', ['it-fp', 'it-arp', 'so-greensleeves'], ['it-fp', 'so-scarborough', 'it-dyn'], ['it-fp', 'it-arp']),
  W(43, 'Lead lines', 'Play a short melody using the pentatonic box.', 'scale', 'Make up one-bar phrases and repeat them. Repeating makes it sound planned.', ['it-pent', 'it-hammer', 'it-slide'], ['it-pent', 'it-backing', 'gm-improv'], ['it-pent', 'it-backing']),
  W(44, 'Shuffle and swing', 'Play the blues with a swung feel.', 'riff', 'Swing means long-short, long-short. Say "doo-bee, doo-bee".', ['it-blues', 'st-mute', 'st-accent'], ['it-blues', 'it-power', 'gm-improv'], ['it-blues', 'st-mute']),
  W(45, 'Faster changes', 'Change chords cleanly at a quicker tempo.', 'change', 'Raise the tempo by 4 beats only when four bars are clean.', ['ch-minute', 'ch-four', 'chordsnap'], ['ch-anchor', 'ch-four', 'st-pat'], ['ch-minute', 'ch-four']),
  W(46, 'Play from memory', 'Know three tunes by heart.', 'ode', 'Ask your child to play one line with eyes closed. It shows what the fingers already know.', ['it-memory', 'so-ode', 'so-amazing'], ['it-memory', 'so-saints', 'so-jingle'], ['it-memory', 'so-saints']),
  W(47, 'Compose', 'Write and play your own tune.', 'tab', 'Ask for a title and a story. It matters more than being perfect.', ['gm-compose', 'tabwrite', 'it-key'], ['gm-compose', 'it-backing', 'gm-improv'], ['gm-compose', 'tabwrite']),
  W(48, 'Dynamics and feeling', 'Make the same tune sound happy, sad, or sleepy.', 'strum', 'Describe the music in colours. It builds listening.', ['it-dyn', 'st-dyn', 'so-sunrise'], ['it-pick', 'st-pat', 'so-play'], ['it-dyn', 'st-pat']),
  W(49, 'Ear and fretboard', 'Name notes on the fretboard and hear them in your head.', 'strings', 'Play "guess the note" at dinner time.', ['it-ear', 'fretfind', 'notebingo'], ['it-ear', 'it-staff', 'cdown'], ['it-ear', 'fretfind']),
  W(50, 'Play-along', 'Play a full tune with the metronome and with a friend.', 'sunrise', 'Keep the beat steady, the rest follows.', ['so-play', 'rh-metro', 'ch-four'], ['so-sunrise', 'so-susanna', 'st-accent'], ['so-play', 'ch-four']),
  W(51, 'Concert preparation', 'Plan a short concert with two or three tunes.', 'sunrise', 'Choose tunes your child knows well. A calm concert beats a hard one.', ['it-memory', 'gm-concert', 'so-perform'], ['so-perform', 'so-duet', 'st-dyn'], ['it-memory', 'so-perform']),
  W(52, 'Check-up 4 and family concert', 'Play your concert and look back at the year.', 'sunrise', 'Record the concert on your phone. Keep it for next year.', ['so-perform', 'gm-concert', 'it-memory'], ['rev-check', 'so-sunrise', 'cd-journal'], ['so-perform', 'so-sunrise'], 52),
];

export const CHECKUPS = {
  13: ['Sit tall with the guitar in the right place', 'Name the six open strings', 'Hold a pick and play a clean down-stroke', 'Play Em with every string ringing', 'Play Em and Am, changing in a bar', 'Play Ode to Joy (or Twinkle) slowly', 'Piece to play: Ode to Joy, one line.'],
  26: ['Make A, E, D, C and G (a few strings may buzz)', 'Change between two chords in a bar without stopping the strum', 'Strum the everyday pattern', 'Play Sunrise Strum', 'Play with the metronome at 60', 'Piece to play: Sunrise Strum, slowly.'],
  39: ['Change between four chords in a loop', 'Play a short fingerpicking pattern', 'Play the pentatonic box and make up a tune', 'Play a twelve-bar blues', 'Read a new line of tab', 'Piece to play: a tune from memory.'],
  52: ['Play a barre or little-F chord, even for a moment', 'Play three tunes from memory', 'Change between chords at 80 bpm', 'Play with someone else', 'Write and play your own tune', 'Piece to play: your concert.'],
};

export const dailyMinutes = (w) => w.daily.reduce((a, x) => a + x.mins, 0);
export function sessionMinutes(session) { return session.blocks.reduce((a, x) => a + x.mins, 0); }
// A shorter session (about 24 minutes) that keeps the warm-up, the first and last main drill, and the cool-down.
export function shortVersion(session, DRILLS) {
  const kind = (x) => DRILLS[x.id].kind;
  const mains = session.blocks.filter((x) => kind(x) !== 'warmup' && kind(x) !== 'cooldown');
  const pick = mains.length > 1 ? [mains[0], mains[mains.length - 1]] : mains;
  return [
    ...session.blocks.filter((x) => kind(x) === 'warmup').map((x) => ({ id: x.id, mins: 4 })),
    ...pick.map((x) => ({ id: x.id, mins: 8 })),
    ...session.blocks.filter((x) => kind(x) === 'cooldown').map((x) => ({ id: x.id, mins: 4 })),
  ];
}
