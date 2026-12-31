// The year plan: 52 weeks, two sessions a week (104 sessions of about 40 minutes), plus a 10-minute daily practice card for the other days.
// Session A leans towards technique (sticks, feet, posture). Session B leans towards grooves, play-along and games.
// A session is: warm-up (5) + three main blocks (10 + 10 + 10) + cool-down (5) = 40 minutes.

export const PHASES = [
  { n: 1, name: 'Foundations', weeks: [1, 13], tag: 'Sit, grip, stroke, counting, first beat', blurb: 'Fall in love with the kit. Learn the parts, how to sit, how to hold the sticks, the stroke, counting, and your first rock beat with the click.' },
  { n: 2, name: 'Beats and fills', weeks: [14, 26], tag: 'Feet, rudiments, notation, fills', blurb: 'Build steady time, the left foot, singles, doubles and the paradiddle, reading a grid, first fills and a crash to start and end a song.' },
  { n: 3, name: 'Styles and song forms', weeks: [27, 39], tag: 'Disco, ride, kick patterns, song form', blurb: 'Play open hi-hat, disco, the ride cymbal and half-time; build independence, play whole song forms and play with someone else.' },
  { n: 4, name: 'Show-ready', weeks: [40, 52], tag: 'Flams, sixteenths, shuffle, your own song', blurb: 'Add flams, ghost notes, sixteenth-note grooves, shuffle and waltz feels, compose a groove, record yourself and play a mini concert.' },
];

// Levels. A child who is new starts at Beginner; one who can play a rock beat with a click starts at Intermediate;
// one who plays fills and song forms starts at Advanced. Every session carries its week's level.
export const LEVELS = [
  { id: 'beginner', name: 'Beginner', weeks: [1, 13], blurb: 'New to drums. Sitting, grip, the stroke, counting and a first rock beat.', who: 'Never played, or can hit a few drums.' },
  { id: 'intermediate', name: 'Intermediate', weeks: [14, 39], blurb: 'Plays a rock beat. Builds the feet, rudiments, fills, reading and styles.', who: 'Plays a rock beat with the click and counts it aloud.' },
  { id: 'advanced', name: 'Advanced', weeks: [40, 52], blurb: 'Plays fills and whole songs. Flams, ghost notes, shuffle, waltz and composing.', who: 'Plays fills, song forms and sixteenth notes.' },
];
export const levelOfWeek = (n) => (n <= 13 ? 'beginner' : n <= 39 ? 'intermediate' : 'advanced');
export const levelStartWeek = (id) => LEVELS.find((l) => l.id === id).weeks[0];

// helper: warm-up, three main blocks, then a cool-down. Minutes default to [5, 10, 10, 10, 5]; "id:12" overrides.
const MINS = [5, 10, 10, 10, 5];
function S(title, items, cool = 'c-stretch') {
  const all = [...items, cool];
  return {
    title,
    blocks: all.map((raw, i) => {
      const [id, m] = raw.split(':');
      return { id, mins: m ? +m : MINS[i] };
    }),
  };
}

const W = (n, theme, goal, scene, tip, a, b, extra = {}) => ({ n, theme, goal, scene, tip, level: levelOfWeek(n), sessions: [a, b].map((x, i) => ({ ...x, id: n + 'ab'[i], level: levelOfWeek(n) })), ...extra });

export const WEEKS = [
  // ---------------------------------------------------------------- PHASE 1: FOUNDATIONS
  W(1, 'Meet the kit and sit right', 'Name every part of the kit, sit on the throne with a tall back, and enjoy making soft sounds.', 'kit',
    'Keep it playful. Let your child explore softly and name things. Ear protection on for any kit playing.',
    S('Kit explorers', ['w-shake', 't-throne', 't-tour', 'm-free'], 'c-listen'),
    S('Hear it, hit it', ['w-sit', 't-tour', 'm-simon', 'c-ears'], 'c-review')),
  W(2, 'Hold the sticks', 'Hold a stick with a loose matched grip: fulcrum, fingers 1 to 5, palms down.', 'grip',
    'The most common mistake is gripping too hard. A loose, comfortable hand is the aim.',
    S('Grip and balance', ['w-wrists', 't-grip', 't-gripgame', 'c-sticks'], 'c-hands'),
    S('Fingers and bounce', ['w-shake', 't-grip', 't-bounce', 'm-free'])),
  W(3, 'Hit and bounce', 'Play a relaxed stroke: lift, fall and rebound, with each hand.', 'stroke',
    'Say "let it bounce" instead of "hit it". The stick does the work.',
    S('Up, down, rebound', ['w-shoulders', 't-stroke', 't-bounce', 't-elbows']),
    S('Bounce and copy', ['w-pad', 't-stroke', 'm-mirror', 'c-setup'], 'c-listen')),
  W(4, 'Counting 1 2 3 4', 'Count four beats aloud and play one stroke on each, steadily.', 'count',
    'Counting out loud is a superpower. Count together with your child.',
    S('Count and play', ['w-clap', 'r-quarter', 't-single', 'm-echo']),
    S('Click and count', ['w-air', 'r-quarter', 't-stroke', 'm-click'], 'c-hands')),
  W(5, 'Right and left: single strokes', 'Play R L R L evenly on the snare or pad, with the same sound from both hands.', 'single',
    'Most kids have one hand louder than the other. Listening for "even" is the training.',
    S('Even singles', ['w-pad', 't-single', 't-heights', 'r-quarter']),
    S('Mirror and challenge', ['w-shake', 't-single', 'm-mirror', 'm-challenge'])),
  W(6, 'The right foot: the kick', 'Play the kick pedal with the ball of the foot, heel down, with a relaxed bounce.', 'feet',
    'The foot is often forgotten. Praise a quiet, relaxed ankle.',
    S('Kick basics', ['w-foot', 't-kick', 'r-quarter', 't-single']),
    S('Stop and go with the kick', ['w-arms', 't-kick', 'm-stop', 'm-click'], 'c-hands')),
  W(7, 'The hi-hat hand', 'Play steady, quiet eighth notes on the hi-hat with the right hand.', 'rock',
    'The hi-hat is the quiet part. Say "small and soft".',
    S('Hi-hat eighths', ['w-wrists', 't-hathand', 'r-eighth', 't-kick']),
    S('Hat and foot', ['w-air', 't-hathand', 't-hatfoot', 'm-click'])),
  W(8, 'Hi-hat and kick together', 'Play the hi-hat with the kick on 1 and 3, together and steady.', 'rock',
    'Hands and feet need time to talk to each other. Slow is fine.',
    S('Hands and foot', ['w-listen', 'g-hatkick', 'r-eighth', 't-hatfoot']),
    S('Backbeat starts', ['w-foot', 'g-hatkick', 't-backbeat', 'm-simon'])),
  W(9, 'Your first rock beat', 'Play the rock beat (hi-hat, kick 1 and 3, snare 2 and 4) for 8 bars.', 'rock',
    'Build it layer by layer. Celebrate the first time it all fits.',
    S('Three layers', ['w-sit', 't-backbeat', 'g-rock', 'r-grid']),
    S('Rock with the click', ['w-listen', 'g-rock', 'm-click', 'm-challenge'], 'c-listen')),
  W(10, 'Soft and loud', 'Play soft, medium and loud strokes on purpose, and a rock beat at two volumes.', 'dyn',
    'Remind your child that loud comes from height, not squeezing. Ear protection for loud playing.',
    S('Heights and volume', ['w-shoulders', 't-heights', 't-cresc', 'g-rock']),
    S('Quiet and loud', ['w-pad', 'g-rock', 'm-quiet', 'c-ears'])),
  W(11, 'Counting the "and"', 'Count 1 & 2 & aloud while playing eighth notes, and play with rests.', 'count',
    'The "and" is just a fast beat in the middle. Say it clearly.',
    S('Numbers and ands', ['w-clap', 'r-eighth', 'r-rests', 'g-rock']),
    S('Silent beats', ['w-air', 'r-rests', 't-single', 'm-echo'])),
  W(12, 'Play along with the click', 'Start a beat after a four-count and play it with the click for 8 bars.', 'song',
    'Starting is hard. Practise the count-in many times.',
    S('Count in', ['w-listen', 'm-click', 'g-intro', 'g-rock']),
    S('Start and finish', ['w-sit', 'g-rock', 'g-end', 'm-record'], 'c-review')),
  W(13, 'Show and tell: check-up 1', 'Play your rock beat for family and tick off the first check-up.', 'song',
    'No pressure. Showing someone is the best way to learn something is real.',
    S('Rehearsal', ['w-shake', 'g-rock', 'g-end', 'm-partner']),
    S('Show time', ['w-wrists', 'g-intro', 'm-concert', 'm-record'], 'c-review'),
    { checkup: 1 }),

  // ---------------------------------------------------------------- PHASE 2: BEATS AND FILLS
  W(14, 'A steady beat', 'Keep a groove steady at 60, 70 and 80 bpm with the click.', 'song',
    'Steady beats the fastest beat. If it gets hard, slow the click down.',
    S('Tempo ladder', ['w-listen', 'm-ladder', 'g-rock', 'r-bars']),
    S('Click and singles', ['w-pad', 't-single', 'm-click', 'm-challenge'])),
  W(15, 'The left foot: hi-hat chick', 'Play the hi-hat pedal on beats 2 and 4 with a relaxed heel-down foot.', 'feet',
    'Two feet doing different things is the biggest step. Go very slowly.',
    S('Chick on 2 and 4', ['w-foot', 't-hatfoot', 'g-hatkick', 't-backbeat']),
    S('Both feet', ['w-sit', 't-hatfoot', 'g-rock', 'c-care'], 'c-hands')),
  W(16, 'Even singles, faster', 'Play singles evenly, with accents, from either hand.', 'single',
    'Speed comes from relaxing, not from trying harder.',
    S('Accents and lead', ['w-pad', 't-single', 't-accents', 't-lead']),
    S('Ladder and mirror', ['w-shake', 't-single', 'm-ladder', 'm-mirror'])),
  W(17, 'Double strokes', 'Play RR LL pairs that sound the same.', 'double',
    'The second stroke is a bounce. Fingers loose.',
    S('Pairs', ['w-wrists', 't-double', 't-bounce', 't-single']),
    S('Pairs and play', ['w-pad', 't-double', 'm-echo', 'm-challenge'])),
  W(18, 'Rock beat variations', 'Move the kick to new places while the hands stay steady.', 'rock',
    'Say the kick pattern aloud before you play it.',
    S('New kick spots', ['w-listen', 'g-rockvar', 't-backbeat', 'r-grid']),
    S('Variations with the click', ['w-sit', 'g-rock', 'g-rockvar', 'm-click'])),
  W(19, 'Sixteenth notes', 'Count 1 e & a and play four strokes per beat at 60 bpm.', 'count',
    'Slow is correct. Four notes per beat is a lot.',
    S('1 e & a', ['w-clap', 'r-sixteenth', 't-single', 't-accents']),
    S('Sixteenths and a beat', ['w-air', 'r-sixteenth', 'g-rock', 'm-echo'])),
  W(20, 'Reading drum notation', 'Read a one-bar drum grid and play it.', 'rock',
    'You do not need to read music yourself. Point to the grid and count aloud with your child.',
    S('Read the grid', ['w-listen', 'r-grid', 'r-write', 'g-rock']),
    S('Write and play', ['w-shake', 'r-write', 'g-rockvar', 'm-mirror'], 'c-review')),
  W(21, 'Around the toms', 'Move the right hand between the toms smoothly and in time.', 'fill',
    'Short, smooth moves. Big swings fall behind the beat.',
    S('Tom tour', ['w-shoulders', 't-toms', 't-around', 'g-rock']),
    S('Simon and toms', ['w-pad', 't-toms', 'm-simon', 'c-tune'])),
  W(22, 'First fills', 'Play a fill in the last half of bar 4 and come back to the groove on time.', 'fill',
    'A fill should lead into beat 1. Keep the pulse in your head.',
    S('Snare and toms', ['w-wrists', 'g-fill1', 'r-bars', 'g-rock']),
    S('Fill with the click', ['w-listen', 'g-fill1', 'm-click', 'm-challenge'])),
  W(23, 'Crash and starting songs', 'Land on the crash on beat 1 after a fill, and start a song with a count-in.', 'song',
    'The crash is the reward. Make it a big finish, then let it ring.',
    S('Crash', ['w-sit', 't-crash', 'g-fill2', 'g-intro']),
    S('Fill and crash', ['w-air', 'g-fill2', 'g-end', 'm-click'])),
  W(24, 'Paradiddle', 'Play the paradiddle slowly on the snare: R L R R, L R L L.', 'para',
    'Say it aloud: pa-ra-did-dle.',
    S('Paradiddle', ['w-pad', 't-para', 't-double', 't-single']),
    S('Paradiddle and grooves', ['w-wrists', 't-para', 'm-echo', 'g-rock'])),
  W(25, 'Accents and control', 'Play accent patterns and a controlled crescendo.', 'dyn',
    'Control is the skill. Praise a smooth crescendo.',
    S('Accent patterns', ['w-shoulders', 't-accents', 't-cresc', 'g-rock']),
    S('Build and quiet', ['w-listen', 't-accents', 'g-build', 'm-quiet'], 'c-listen')),
  W(26, 'Mid-year show: check-up 2', 'Play a groove with a fill and crash and tick off the second check-up.', 'song',
    'Record this one if you can. It will be fun to hear it at the end of the year.',
    S('Rehearsal', ['w-shake', 'g-song', 'g-fill2', 'm-record']),
    S('Show time', ['w-wrists', 'g-rockvar', 'm-concert', 'm-partner'], 'c-review'),
    { checkup: 2 }),

  // ---------------------------------------------------------------- PHASE 3: STYLES AND SONG FORMS
  W(27, 'Open hi-hat', 'Open and close the hi-hat with the left foot, in time.', 'hat',
    'Open is a sizzle, closed is tight. Listen for the difference.',
    S('Open and closed', ['w-foot', 't-hatopen', 'g-rock', 't-hatfoot']),
    S('Open hat groove', ['w-listen', 't-hatopen', 'g-disco', 'm-click'])),
  W(28, 'Disco: four on the floor', 'Play the disco beat with an open hi-hat on the "and".', 'disco',
    'Light feet. The kick is a heartbeat.',
    S('Four kicks', ['w-foot', 'g-four', 't-hatopen', 'g-disco']),
    S('Disco with fills', ['w-air', 'g-disco', 'g-fill1', 'm-click'])),
  W(29, 'The ride cymbal', 'Play the rock beat with the right hand on the ride cymbal.', 'ride',
    'The ride rings and blends. Softer is better.',
    S('Ride basics', ['w-shoulders', 't-ride', 'g-rockride', 't-hatfoot']),
    S('Ride and fills', ['w-listen', 'g-rockride', 'g-fill2', 'm-click'])),
  W(30, 'Kick patterns', 'Play four kick patterns while the hands stay steady.', 'rock',
    'Look at the hi-hat. The hands never copy the foot.',
    S('Independence', ['w-foot', 'g-rockvar', 'g-indep', 'r-grid']),
    S('Hands steady, feet move', ['w-sit', 'g-indep', 'g-rock', 'm-challenge'])),
  W(31, 'Longer fills', 'Play a four-note fill on snare, high tom, mid tom and floor tom.', 'fill',
    'A fill is a short story. Aim for a clean ending on the crash.',
    S('Sixteenth fills', ['w-wrists', 'g-fill3', 't-around', 'r-sixteenth']),
    S('Fill and crash', ['w-pad', 'g-fill3', 'g-fill2', 'c-break'])),
  W(32, 'Rolls and endings', 'Play a short double-stroke roll and end a song cleanly.', 'double',
    'End on purpose: a crash, a fill or a fade.',
    S('Rolls', ['w-pad', 't-rolls', 'g-end', 't-double']),
    S('Endings', ['w-wrists', 't-rolls', 'g-end', 'm-echo'], 'c-review')),
  W(33, 'Song forms', 'Count the bars of a verse and chorus and play a full song form.', 'song',
    'Counting bars is like counting steps: steady and calm.',
    S('Count the bars', ['w-listen', 'r-bars', 'g-song', 't-crash']),
    S('A whole song', ['w-sit', 'g-song', 'g-intro', 'm-record'])),
  W(34, 'Tunes you know', 'Clap and play the rhythm of public-domain tunes on the snare.', 'count',
    'Tunes like Twinkle or Jingle Bells let your child feel rhythm inside a melody.',
    S('Tune rhythms', ['w-clap', 'r-tunes', 't-single', 'g-rock']),
    S('Play with a partner', ['w-air', 'r-tunes', 'm-echo', 'm-partner'])),
  W(35, 'Independence and balance', 'Play a groove while changing one limb at a time.', 'rock',
    'This is hard. Break it into one limb at a time.',
    S('One limb at a time', ['w-foot', 'g-indep', 't-hatopen', 'g-rockvar']),
    S('Stop and tempo', ['w-listen', 'g-indep', 'm-stop', 'm-ladder'])),
  W(36, 'Tempo control', 'Keep the groove steady while the click goes slower and faster.', 'song',
    'Practise slow and fast. Both are hard, in different ways.',
    S('Slow and quick', ['w-pad', 'm-ladder', 't-single', 'g-rock']),
    S('Ladder and fills', ['w-shake', 'm-ladder', 'm-challenge', 'g-fill2'])),
  W(37, 'Half-time feel', 'Play the half-time beat: the snare on beat 3.', 'rock',
    'Half-time feels like a slow heartbeat. Count in a calm voice.',
    S('Half-time', ['w-sit', 'g-half', 'g-rock', 'g-fill1']),
    S('Styles', ['w-listen', 'g-half', 'g-disco', 'm-click'])),
  W(38, 'Playing with others', 'Play a groove while a partner claps or plays, and stop together.', 'parent',
    'Playing together means listening more than playing.',
    S('Listen and stop', ['w-listen', 'm-partner', 'm-stop', 'g-song']),
    S('Partner play', ['w-sit', 'm-partner', 'g-intro', 'm-record'], 'c-review')),
  W(39, 'Show time: check-up 3', 'Play a song form with fills and a crash and tick off the third check-up.', 'song',
    'Aim for fun and for steady time.',
    S('Rehearsal', ['w-shake', 'g-song', 'g-fill3', 'm-partner']),
    S('Concert', ['w-wrists', 'g-disco', 'm-concert', 'm-record'], 'c-review'),
    { checkup: 3 }),

  // ---------------------------------------------------------------- PHASE 4: SHOW-READY
  W(40, 'Flams', 'Play a clean flam with either hand at a slow tempo.', 'flam',
    'Flams are about two heights. Keep the sticks relaxed.',
    S('Flams', ['w-pad', 't-flam', 't-para', 't-accents']),
    S('Flam and fill', ['w-wrists', 't-flam', 'g-fill1', 'm-echo'])),
  W(41, 'Paradiddles on the kit', 'Play paradiddles around the toms.', 'para',
    'Keep the stickings the same, only the drum changes.',
    S('Around the kit', ['w-pad', 't-para', 't-around', 'g-fill3']),
    S('Paradiddle fills', ['w-wrists', 't-para', 'g-fill3', 'm-challenge'])),
  W(42, 'Sixteenth-note hi-hat grooves', 'Play four hi-hat strokes per beat with kick on 1 and 3 and snare on 2 and 4.', 'count',
    'Very soft hi-hat. The snare must stay on 2 and 4.',
    S('Sixteenth grooves', ['w-wrists', 'g-sixteenth', 't-ghost', 'r-sixteenth']),
    S('Groove and fill', ['w-listen', 'g-sixteenth', 'g-fill2', 'm-click'])),
  W(43, 'Shuffle and triplets', 'Play three even notes per beat and a simple shuffle groove.', 'count',
    'Say "long-short" or "1-trip-let". Relaxed.',
    S('Triplets', ['w-clap', 'r-triplet', 'r-shuffle', 'g-shuffle']),
    S('Shuffle', ['w-air', 'g-shuffle', 'r-triplet', 'm-click'])),
  W(44, 'Ghost notes and feel', 'Add very soft snare notes between the backbeats.', 'dyn',
    'The ghost notes are barely there. Quiet is the skill.',
    S('Ghost notes', ['w-shoulders', 't-ghost', 'g-rock', 't-lead']),
    S('Feel', ['w-listen', 't-ghost', 'g-sixteenth', 'm-quiet'])),
  W(45, 'Waltz (3/4)', 'Play a three-beat waltz groove and count 1 2 3.', 'count',
    'The waltz has three beats in each bar. Count it aloud.',
    S('Count in three', ['w-clap', 'r-waltz', 'g-waltz', 't-ride']),
    S('Waltz and fill', ['w-air', 'g-waltz', 'g-fill1', 'm-click'])),
  W(46, 'Build a song', 'Plan a song: intro, verse, chorus, ending.', 'song',
    'Writing the form on paper helps.',
    S('Song form', ['w-sit', 'g-song', 'g-build', 'g-end']),
    S('Compose', ['w-listen', 'g-compose', 'g-song', 'm-record'])),
  W(47, 'Heel-up power and stamina', 'Try the heel-up kick for louder, longer playing, only if the heel-down kick is easy.', 'feet',
    'Keep the leg relaxed. Stop if the knee or ankle gets tired.',
    S('Heel up', ['w-foot', 't-kickup', 'g-four', 't-hatfoot']),
    S('Power groove', ['w-shake', 't-kickup', 'g-disco', 'c-break'])),
  W(48, 'Relax and play long', 'Play 16 bars without tension: loose shoulders and elbows.', 'dyn',
    'Tension is the enemy of speed and of sound.',
    S('Relaxed playing', ['w-shoulders', 't-elbows', 'm-ladder', 'g-rock']),
    S('Quiet and long', ['w-sit', 'm-quiet', 'g-build', 'm-challenge'])),
  W(49, 'Compose your groove', 'Write a 2-bar groove with a fill and play it for 8 bars.', 'rock',
    'It is their music. Let them choose.',
    S('Write it', ['w-listen', 'r-write', 'g-compose', 'g-fill2']),
    S('Play it with a partner', ['w-pad', 'g-compose', 'm-partner', 'm-record'])),
  W(50, 'Listen back and improve', 'Record yourself, listen back and fix one thing.', 'song',
    'Listen like a coach. Start with what was good.',
    S('Record and listen', ['w-wrists', 'm-record', 't-accents', 'g-rock']),
    S('Fix and record', ['w-listen', 'm-record', 'g-fill3', 'g-song'])),
  W(51, 'Concert rehearsal', 'Rehearse the concert programme: count-in, song, ending.', 'song',
    'Run it twice: once easy, once like the real thing.',
    S('Run the show', ['w-shake', 'g-song', 'g-intro', 'g-end']),
    S('Stop, start, finish', ['w-sit', 'g-song', 'm-stop', 'm-record'], 'c-review')),
  W(52, 'Mini concert: check-up 4', 'Play your own song for family and friends. Celebrate the year.', 'song',
    'Celebrate. Take a photo of the drummer and write down their favourite moment of the year.',
    S('Final rehearsal', ['w-wrists', 'g-song', 'g-end', 'm-challenge']),
    S('Concert day', ['w-listen', 'g-compose', 'm-concert', 'm-record'], 'c-review'),
    { checkup: 4 }),
];

// What to tick at each check-up: a self-assessment a parent can see and judge, plus a short piece to play.
export const CHECKUPS = {
  1: ['Sits tall on the throne with the feet flat on the pedals', 'Holds the sticks with a loose matched grip (fulcrum, fingers 1 to 5)', 'Names every part of the kit', 'Plays 8 even strokes, R L R L, on the snare', 'Plays the rock beat (hi-hat, kick 1 and 3, snare 2 and 4) for 8 bars', 'Counts "1 & 2 & 3 & 4 &" aloud while playing', 'Short piece: play the rock beat for 8 bars at 70 bpm and finish with a crash'],
  2: ['Plays the hi-hat pedal on 2 and 4 with the left foot', 'Plays singles and doubles evenly at 70 bpm', 'Plays the paradiddle slowly (R L R R, L R L L)', 'Counts eighth and sixteenth notes aloud', 'Reads a one-bar drum grid and plays it', 'Plays a fill on bar 4 and lands on a crash', 'Short piece: 4 bars of rock beat, a fill, a crash and 4 more bars, with the click at 76 bpm'],
  3: ['Plays an open and closed hi-hat groove', 'Plays the disco beat and the half-time beat', 'Plays the ride cymbal groove', 'Plays a groove while the kick changes', 'Counts the bars of a song form aloud', 'Starts with a count-in and ends cleanly', 'Short piece: a song with intro, verse, chorus and ending, at least 24 bars'],
  4: ['Plays flams and paradiddles around the kit', 'Plays a sixteenth-note hi-hat groove at 70 bpm', 'Plays a shuffle and a waltz', 'Plays ghost notes very softly', 'Plays 16 bars with relaxed shoulders and no tension', 'Records and listens back, and picks one thing to improve', 'Short piece: your own composed groove with a fill and an ending, 16 bars or more'],
};

export function sessionMinutes(session) { return session.blocks.reduce((a, b) => a + b.mins, 0); }

// A shorter version (about 25 minutes): warm-up (4), the first main block (9), the last main block (8) and a short cool-down (4).
export function shortVersion(session, DRILLS) {
  const kind = (b) => DRILLS[b.id].kind;
  const mains = session.blocks.filter((b) => kind(b) !== 'warmup' && kind(b) !== 'cooldown');
  const pick = mains.length > 1 ? [mains[0], mains[mains.length - 1]] : mains;
  return [
    ...session.blocks.filter((b) => kind(b) === 'warmup').map((b) => ({ id: b.id, mins: 4 })),
    ...pick.map((b, k) => ({ id: b.id, mins: k === 0 ? 9 : 8 })),
    ...session.blocks.filter((b) => kind(b) === 'cooldown').map((b) => ({ id: b.id, mins: 4 })),
  ];
}

// The 10-minute daily practice card for the days without a session: a short warm-up, a technique block and a groove or game.
export function dailyCard(week) {
  const A = week.sessions[0].blocks, B = week.sessions[1].blocks;
  return [{ id: A[0].id, mins: 2 }, { id: A[1].id, mins: 4 }, { id: B[B.length - 3].id, mins: 4 }];
}
