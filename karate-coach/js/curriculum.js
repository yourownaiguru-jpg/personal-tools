// The year plan: 52 weeks, two sessions a week (104 sessions of about 60 minutes).
// Session A leans towards technique, footwork and forms. Session B leans towards partner and pad drills, conditioning and games.
// A session is: warm-up (10) + three main blocks (15 + 15 + 15) + cool-down (5). The levels map loosely to belt stages in many clubs;
// this plan does not grade and is not an official syllabus: check your club for its own belt requirements.

export const PHASES = [
  { n: 1, name: 'Foundations', weeks: [1, 13], tag: 'Manners, fist, stances, first punches and kicks', blurb: 'Learn the dojo manners, how to make a fist, the first stances and the first punches, blocks and kicks. Slow and tidy.' },
  { n: 2, name: 'Core techniques', weeks: [14, 26], tag: 'Blocks, kicks, first kata, pad work', blurb: 'Build all four blocks, front and roundhouse kicks, the first kata moves and pad work with a parent.' },
  { n: 3, name: 'Partner and forms', weeks: [27, 39], tag: 'Distance, controlled partner drills, kata, fitness', blurb: 'Learn distance and control with a partner, finish the first kata and build fitness. Everything stays non-contact or very light.' },
  { n: 4, name: 'Putting it together', weeks: [40, 52], tag: 'Combinations, timing, kata performance, show day', blurb: 'Link techniques into combinations, sharpen timing and kata and finish with a family show.' },
];

export const LEVELS = [
  { id: 'beginner', name: 'Beginner', weeks: [1, 13], blurb: 'White to yellow or orange belt style basics: manners, stances, first punches, blocks and a first kick.', who: 'Never done karate, or just started.' },
  { id: 'intermediate', name: 'Intermediate', weeks: [14, 39], blurb: 'Green, blue and purple belt style work: all blocks, more kicks, a first kata and controlled partner drills.', who: 'Knows the basic stances, punches and bows.' },
  { id: 'advanced', name: 'Advanced', weeks: [40, 52], blurb: 'Brown and black-track style work: combinations, timing, kata performance and fitness.', who: 'Does the basics well and has done a kata.' },
];
export const levelOfWeek = (n) => (n <= 13 ? 'beginner' : n <= 39 ? 'intermediate' : 'advanced');
export const levelStartWeek = (id) => LEVELS.find((l) => l.id === id).weeks[0];

const WARM = ['w-jog', 'w-joints', 'w-jacks', 'w-twist', 'w-lunge', 'w-kihon', 'w-balance', 'w-animals', 'w-flex'];
const COOL = ['c-stretch', 'c-bow', 'c-review', 'c-slow', 'c-yoga'];
const MINS = [10, 15, 15, 15, 5];

function session(n, i, mids) {
  const ids = [WARM[(n * 2 + i) % WARM.length], ...mids, COOL[(n + i) % COOL.length]];
  return { blocks: ids.map((id, k) => ({ id, mins: MINS[k] })) };
}

// [week, theme, goal, 3D lesson, parent tip, session A drills, session B drills, check-up?]
const TABLE = [
  [1, 'Dojo manners and ready stance', 'Bow, line up, stand in ready stance and make a proper fist.', 'dojo', 'Keep it playful. Praise good manners as much as good technique.', ['r-bow', 'r-rei', 'r-fist'], ['r-etiquette', 'f-musubi', 'r-count']],
  [2, 'The fist and a first punch', 'Make a fist with the thumb outside and punch the air with a straight wrist.', 'fist', 'Check the thumb every time. A tucked thumb can be hurt.', ['r-fist', 'k-seiken', 'k-hikite'], ['f-musubi', 'k-seiken', 'g-balloon']],
  [3, 'Front stance', 'Step into a front stance with the knee over the toes and the back leg straight.', 'zenkutsu', 'Tape the feet positions on the floor. Praise the back heel staying down.', ['f-footprints', 'f-zenkutsu', 'f-hips'], ['f-zenkutsu', 'g-statue', 'r-count']],
  [4, 'The reverse punch', 'Punch with the back hand while pulling the other fist to the hip.', 'gyaku', 'Slow is better than fast this week. Say "hips, then fist".', ['f-zenkutsu', 'k-gyaku', 'k-hikite'], ['k-gyaku', 'g-simon', 'r-count']],
  [5, 'Horse stance', 'Hold a horse stance for 10 seconds with the knees over the toes.', 'kiba', 'Hold for short times only. Stop when the knees fall in.', ['f-kiba', 'k-hikite', 'k-seiken'], ['f-kiba', 'g-statue', 'x-core']],
  [6, 'Stepping punch', 'Step forward into a front stance and punch together.', 'oizuki', 'Let the child step first without the punch. Add the arm when the feet are steady.', ['f-steps', 'k-oi', 'f-footprints'], ['k-oi', 'g-obstacle', 'r-count']],
  [7, 'Balance and knee lifts', 'Stand on one leg for 5 seconds and lift the knee to belt height.', 'maegeri', 'Hold the child\'s hand at first. Balance improves quickly with practice.', ['f-balance', 'k-knee', 'k-gyaku'], ['k-knee', 'g-balloon', 'x-legs']],
  [8, 'Back stance', 'Sit into a back stance with most weight on the back leg.', 'kokutsu', 'Check the back foot is turned out and the back knee points over the toes.', ['f-kokutsu', 'f-transition', 'k-gyaku'], ['f-kokutsu', 'g-statue', 'x-breath']],
  [9, 'Counting and punching', 'Do 10 stepping punches counting in Japanese.', 'counting', 'Count together. Loud counting helps breathing and keeps the pace even.', ['k-oi', 'k-ippon', 'r-count'], ['k-gyaku', 'g-simon', 'x-core']],
  [10, 'Low block', 'Do a clean low block (gedan-barai) in a front stance.', 'blocks', 'Show the cross-then-sweep slowly. Many children skip the cross.', ['k-gedan', 'f-zenkutsu', 'k-gyaku'], ['k-gedan', 'g-simon', 'r-names']],
  [11, 'First front kick', 'Do a front kick at knee to belt height and set the foot down with control.', 'maegeri', 'Knee up first, always. Good balance matters more than height.', ['k-knee', 'k-mae', 'f-balance'], ['k-mae', 'g-balloon', 'x-flex']],
  [12, 'Safety and rules', 'Know the safety rules, the stop signal and how to set up a safe space.', 'safety', 'Practise the stop word until it is automatic.', ['r-safety', 'k-gyaku', 'r-rules'], ['m-space', 'm-small', 'g-treasure']],
  [13, 'Check-up 1', 'Show the stances, punches, a block and a kick learned so far.', 'dojo', 'This is a check-up, not a grading. Celebrate what is going well.', ['r-names', 'f-transition', 'k-combo'], ['m-review', 'g-statue', 'm-demo'], 1],
  [14, 'Rising block', 'Do a rising block (age-uke) a fist-width above the forehead.', 'blocks', 'The fist should end over the forehead. Check it in a mirror.', ['k-age', 'f-zenkutsu', 'k-gedan'], ['k-age', 'g-simon', 'k-gyaku']],
  [15, 'Outside block', 'Do an outside block (soto-uke) with the elbow close to the body.', 'blocks', 'A lot of children flap the elbow out. Place a fist-sized gap.', ['k-soto', 'k-age', 'f-steps'], ['k-soto', 'g-simon', 'x-legs']],
  [16, 'Inside block', 'Do an inside block (uchi-uke) to shoulder height.', 'blocks', 'Practise slowly. The hips stay still while the arm moves.', ['k-uchi', 'k-soto', 'f-turn'], ['k-uchi', 'k-combo', 'g-statue']],
  [17, 'Block and punch', 'Link a block with a counter punch in two clear moves.', 'blocks', 'Block first, then punch. Two separate beats at first.', ['k-combo', 'k-oi', 'k-gedan'], ['k-combo', 'g-obstacle', 'x-core']],
  [18, 'Front kick control', 'Do 5 front kicks per leg with a tidy chamber and a quick return.', 'maegeri', 'Count the number of tidy kicks, not the speed.', ['k-mae', 'k-hold', 'f-balance'], ['k-maeshield', 'k-knee', 'g-balloon']],
  [19, 'Kick line', 'Kick and step across the room with a stance after each kick.', 'maegeri', 'Always end the kick in a stable stance. Stop there.', ['k-kickline', 'k-mae', 'k-gyaku'], ['p-shield', 'k-maeshield', 'x-flex']],
  [20, 'Turning', 'Turn 90 and 180 degrees on the spot and keep the stance.', 'kata', 'Pivot on the ball of the foot, not a flat foot.', ['f-turn', 'k-oi', 'f-hips'], ['f-turn', 'g-obstacle', 'k-combo']],
  [21, 'Kata: the start', 'Learn the start of a first kata with the turn and the low block.', 'kata', 'Tape the footprints and walk the path before adding arms.', ['a-yoi', 'f-turn', 'k-gedan'], ['a-yoi', 'a-embusen', 'g-statue']],
  [22, 'Kata: first four moves', 'Do the first four moves of a first kata slowly and tidily.', 'kata', 'Your club\'s kata may differ. Follow your instructor.', ['a-heian1', 'f-zenkutsu', 'k-oi'], ['a-heian1', 'a-embusen', 'x-breath']],
  [23, 'Pad punching', 'Punch a focus mitt with a straight gyaku-zuki and a good stance.', 'mitts', 'Hold the mitt still at chest height, facing the child.', ['k-mitts', 'k-gyaku', 'f-hips'], ['k-mitts', 'k-combo2', 'p-pads']],
  [24, 'Roundhouse kick', 'Do a roundhouse kick (mawashi-geri) at belt height in the air.', 'mawashi', 'Turn the heel to the target. Skip it on days the hips feel tight.', ['k-maw', 'k-knee', 'f-balance'], ['k-maw', 'k-mae', 'x-flex']],
  [25, 'Shield circuit', 'Kick and punch pads in short rounds with rests.', 'shield', 'Stand on a mat, one foot back, and give a little with each kick.', ['p-shield', 'k-mawshield', 'k-maeshield'], ['p-shield', 'k-kickline', 'g-relay']],
  [26, 'Check-up 2', 'Show all four blocks, a front kick, a roundhouse and the first kata moves.', 'dojo', 'Tick what the child can do. Repeat the rest next month.', ['m-review', 'r-belts', 'a-heian1'], ['m-review', 'k-maeshield', 'm-demo'], 2],
  [27, 'Distance (maai)', 'Keep the right gap with a partner and move in with a sliding step.', 'kumite', 'Use a line on the floor to show the gap at first.', ['p-maai', 'f-slide', 'k-gyaku'], ['p-maai', 'p-mirror', 'g-simon']],
  [28, 'Controlled touch', 'Stop a slow punch a hand-width short of the body, every time.', 'kumite', 'Stay within arm\'s reach. Stop the drill at the first sign of speed.', ['p-touch', 'f-slide', 'r-safety'], ['p-touch', 'p-mirror', 'x-speed']],
  [29, 'Slow blocks with a partner', 'Block a slow stopped punch with a low or outside block.', 'blocks', 'The attacker is slow and open-handed. The aim is to learn the block.', ['p-block', 'k-soto', 'k-gedan'], ['p-block', 'p-touch', 'g-simon']],
  [30, 'One-step drill', 'Do a one-step drill: block and a stopped counter, then bow and swap.', 'kumite', 'It is choreography, not a fight. Keep a calm face.', ['p-ippon', 'p-block', 'f-slide'], ['p-ippon', 'p-mirror', 'x-core']],
  [31, 'Kata refine', 'Make each stance in the kata strong and still.', 'kata', 'One thing to fix per run. Praise the best move first.', ['a-heian1', 'a-tempo', 'f-turn'], ['a-review', 'a-heian1', 'x-legs']],
  [32, 'Side kick intro', 'Do a low side kick (yoko-geri) slowly with a chamber.', 'yoko', 'Low and clean. Do not push for height.', ['k-yoko', 'f-balance', 'k-hold'], ['k-yoko', 'k-mae', 'x-flex']],
  [33, 'Kick combinations', 'Link two kicks or a kick and a punch with a stance in between.', 'maegeri', 'Reset the stance after each kick before the next move.', ['k-kickline', 'k-mawshield', 'k-gyaku'], ['p-shield', 'k-combo2', 'g-relay']],
  [34, 'Speed and reaction', 'React to a signal with a block, a step or a punch.', 'mitts', 'Vary the timing so the child watches, not guesses.', ['x-speed', 'k-gyaku', 'f-slide'], ['x-speed', 'p-target', 'g-obstacle']],
  [35, 'Stance power', 'Hold and switch stances with a steady, level head.', 'zenkutsu', 'Keep holds short. Quality over time.', ['f-kiba', 'f-kokutsu', 'f-transition'], ['f-kiba', 'k-combo', 'x-legs']],
  [36, 'Fitness base', 'Build stamina and core strength through short circuits.', 'warmup', 'Body-weight exercises only. Keep the rests long enough.', ['x-core', 'x-jump', 'x-rope'], ['x-legs', 'g-relay', 'x-flex']],
  [37, 'Kata flow', 'Do the kata with smooth timing and a calm breath.', 'kata', 'A good kata has a beginning, a middle and an end. Bow at both.', ['a-tempo', 'a-review', 'f-turn'], ['a-embusen', 'a-heian1', 'x-breath']],
  [38, 'Pad rounds', 'Do rounds of mitt work with a calm rhythm and rests.', 'mitts', 'End a round when the form drops. Rest fully.', ['p-pads', 'k-combo2', 'p-target'], ['p-pads', 'p-shield', 'g-relay']],
  [39, 'Check-up 3', 'Show controlled partner drills and the full first kata.', 'dojo', 'Celebrate. This is a check-up, not a grading.', ['m-review', 'a-review', 'p-ippon'], ['m-review', 'p-shield', 'm-demo'], 3],
  [40, 'Combinations', 'Link three techniques smoothly: block, punch, kick.', 'blocks', 'Let the child name the combination. Ownership builds focus.', ['k-combo', 'k-ippon', 'k-combo2'], ['p-pads', 'k-combo2', 'g-obstacle']],
  [41, 'Strong stances', 'Move between stances with a level head and perfect feet.', 'zenkutsu', 'Check feet with tape marks on the floor.', ['f-kiba', 'f-kokutsu', 'f-zenkutsu'], ['f-transition', 'k-oi', 'x-legs']],
  [42, 'Better kicks', 'Do front and roundhouse kicks with a clear chamber and a fast return.', 'mawashi', 'A good kick returns as fast as it goes out.', ['k-maeshield', 'k-mawshield', 'k-hold'], ['p-shield', 'k-kickline', 'x-flex']],
  [43, 'Kata with power', 'Add power to the stances and a sharp finish to each move.', 'kata', 'Tidy first, then strong. Fast comes last.', ['a-heian1', 'a-tempo', 'f-hips'], ['a-review', 'a-embusen', 'x-breath']],
  [44, 'Timing', 'Step in and out at the right moment during a controlled drill.', 'kumite', 'Use a count. Eyes up, not on the feet.', ['p-maai', 'p-ippon', 'f-slide'], ['p-block', 'p-touch', 'x-speed']],
  [45, 'Defence and counter', 'Block calmly and counter with a stopped punch.', 'blocks', 'Calm faces and slow speed. Fast is for later.', ['p-block', 'k-combo', 'p-ippon'], ['p-mirror', 'k-soto', 'g-simon']],
  [46, 'Speed and snap', 'Make punches and kicks snappy but tidy.', 'gyaku', 'Quick return is more important than fast out.', ['k-gyaku', 'k-mae', 'x-speed'], ['p-pads', 'k-combo2', 'x-core']],
  [47, 'Fitness for karate', 'Build strength, stamina and balance with safe circuits.', 'warmup', 'Water and rests. Two sessions a week are enough.', ['x-jump', 'x-core', 'x-legs'], ['x-rope', 'm-outdoor', 'x-flex']],
  [48, 'Kata: show it', 'Perform the kata as a mini performance with a bow at each end.', 'kata', 'Ask the child to teach the kata to you. Teaching is learning.', ['a-review', 'a-tempo', 'a-heian1'], ['a-yoi', 'a-review', 'x-breath']],
  [49, 'Distance and control', 'Show good distance and control in every partner drill.', 'kumite', 'Control is the most important skill in partner work.', ['p-maai', 'p-touch', 'f-slide'], ['p-ippon', 'p-mirror', 'r-safety']],
  [50, 'Putting it together', 'Link stances, blocks, punches, kicks and kata into one flowing session.', 'blocks', 'Let the child plan part of the session.', ['k-combo', 'p-shield', 'k-gyaku'], ['p-pads', 'g-obstacle', 'a-heian1']],
  [51, 'Show day', 'Prepare a short demonstration for family or friends.', 'dojo', 'Practise the bow at the start and the end. Keep it short.', ['m-demo', 'a-review', 'k-combo'], ['m-demo', 'p-shield', 'g-relay']],
  [52, 'Check-up 4 and celebration', 'Show everything from the year and celebrate your progress.', 'dojo', 'Look back at week 1 together. Praise how far the child has come.', ['m-review', 'a-review', 'k-combo'], ['m-review', 'p-shield', 'm-demo'], 4],
];

export const WEEKS = TABLE.map(([n, theme, goal, scene, tip, a, b, chk]) => ({
  n, theme, goal, scene, tip, level: levelOfWeek(n),
  sessions: [a, b].map((mids, i) => ({ ...session(n, i, mids), id: n + 'ab'[i], level: levelOfWeek(n) })),
  ...(chk ? { checkup: chk } : {}),
}));

export const CHECKUPS = {
  1: ['Bows correctly and stands in ready stance', 'Makes a fist with the thumb outside', 'Front stance: knee over the toes, back leg straight', 'Horse stance for 10 seconds', 'Reverse punch with a turning hip', 'Stepping punch with the landing', 'Low block', 'Front kick at knee or belt height with balance'],
  2: ['All four blocks with clean shape', 'Front kick and roundhouse kick at belt height', 'Back stance with the weight on the back leg', 'First four kata moves in order', 'Punches a focus mitt with a straight punch', 'Counts in Japanese to 10', 'Knows the safety rules and the stop signal'],
  3: ['Keeps the distance (maai) in a partner drill', 'Stops a slow punch a hand-width short, every time', 'Blocks a slow attack calmly', 'Does a one-step drill with a bow at the end', 'Performs the full first kata with a bow at each end', 'Does a low side kick slowly with a chamber', 'Holds a one-leg balance for 10 seconds'],
  4: ['Links a block, a punch and a kick smoothly', 'Strong stances and level head when stepping', 'Front and roundhouse kicks with a fast return', 'Performs the kata with strong stances and a calm breath', 'Shows control in every partner drill', 'Warms up and cools down on their own', 'Shows good manners and helps younger children'],
};

export function sessionMinutes(session) { return session.blocks.reduce((a, b) => a + b.mins, 0); }

// A shorter version (about 36 minutes): warm-up (6), the first main block (14), the last main block (12) and a short cool-down (4).
export function shortVersion(session, DRILLS) {
  const kind = (b) => DRILLS[b.id].kind;
  const mains = session.blocks.filter((b) => kind(b) !== 'warmup' && kind(b) !== 'cooldown');
  const pick = mains.length > 1 ? [mains[0], mains[mains.length - 1]] : mains;
  return [
    ...session.blocks.filter((b) => kind(b) === 'warmup').map((b) => ({ id: b.id, mins: 6 })),
    ...pick.map((b, k) => ({ id: b.id, mins: k === 0 ? 14 : 12 })),
    ...session.blocks.filter((b) => kind(b) === 'cooldown').map((b) => ({ id: b.id, mins: 4 })),
  ];
}
