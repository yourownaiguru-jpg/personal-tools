// The year plan: 52 weeks, two sessions a week (104 sessions of about 40 minutes) plus a 10-minute daily practice card for the other days.
// Session A leans towards technique (new strokes, hand shape). Session B leans towards rhythm, thekas and pieces.
// A session is: warm-up (5) + bols or rhythm (8-10) + technique (12) + theka or piece (8-10) + cool-down (5).

export const PHASES = [
  { n: 1, name: 'First sounds', weeks: [1, 13], tag: 'Sit, hands, Na Tin Tun Te Ge Ke, Dha, Keherwa', blurb: 'Meet the tabla, sit well and learn the first strokes. Say every bol before you play it. Finish the quarter with Keherwa.' },
  { n: 2, name: 'First taals', weeks: [14, 26], tag: 'Dadra, tirakita, Teentaal', blurb: 'Cleaner sounds, a second taal, the first fast notes, and the big one: Teentaal with its clap and wave.' },
  { n: 3, name: 'More taals, and sam', weeks: [27, 39], tag: 'Jhaptaal, Ektaal, tihai, accompanying', blurb: 'Uneven groups in Jhaptaal and Ektaal, soft and loud, finding sam, a first tihai and playing along with a song.' },
  { n: 4, name: 'Performing', weeks: [40, 52], tag: 'Kayda, mukhda, solo, recital', blurb: 'Speed with clarity, simple patterns of your own, listening, and a small recital for the family.' },
];

export const LEVELS = [
  { id: 'beginner', name: 'Beginner', weeks: [1, 13], blurb: 'New to tabla. Posture, hand shape, the six first strokes, Dha and Keherwa.', who: 'Never played, or can make a few sounds.' },
  { id: 'intermediate', name: 'Intermediate', weeks: [14, 39], blurb: 'Can play Keherwa. Builds Dadra, Teentaal, Jhaptaal and Ektaal, tirakita and a first tihai.', who: 'Plays Keherwa steadily and knows clap and wave.' },
  { id: 'advanced', name: 'Advanced', weeks: [40, 52], blurb: 'Plays several taals. Speed, patterns, a solo of your own and a recital.', who: 'Plays Teentaal and one more taal, and can find sam.' },
];
export const levelOfWeek = (n) => (n <= 13 ? 'beginner' : n <= 39 ? 'intermediate' : 'advanced');
export const levelStartWeek = (id) => LEVELS.find((l) => l.id === id).weeks[0];

// helpers: warm-up, two main blocks, a third, then a cool-down. Minutes: A = [5, 8, 12, 10, 5]; B = [5, 10, 12, 8, 5].
const MA = [5, 8, 12, 10, 5], MB = [5, 10, 12, 8, 5];
function S(title, items, mins) {
  return { title, blocks: items.map((id, i) => ({ id, mins: mins[i] })) };
}
const A = (title, ids) => S(title, ids, MA);
const B = (title, ids) => S(title, ids, MB);

// the 10-minute daily practice card for the other days: warm-up, two drills from the week, and a gentle finish
function daily(a, b) {
  const pick = (blocks, k) => blocks[k].id;
  const d1 = pick(a.blocks, 2), d2 = pick(b.blocks, 2) !== d1 ? pick(b.blocks, 2) : pick(b.blocks, 1);
  return [{ id: pick(a.blocks, 0), mins: 2 }, { id: d1, mins: 4 }, { id: d2, mins: 3 }, { id: 'c-shake', mins: 1 }];
}
const W = (n, theme, goal, scene, tip, a, b, extra = {}) => ({ n, theme, goal, scene, tip, level: levelOfWeek(n), sessions: [a, b].map((x, i) => ({ ...x, id: n + 'ab'[i], level: levelOfWeek(n) })), daily: daily(a, b), ...extra });

export const WEEKS = [
  // ---------------------------------------------------------------- PHASE 1
  W(1, 'Meet the tabla and sit tall', 'Name the two drums and their parts, and sit cross-legged with a straight back.', 'meet',
    'Keep it playful. Let your child touch the drums gently and explore the sounds before any rules.',
    A('Hello tabla', ['w-namaste', 'p-meet', 'p-sit', 'p-shape', 'c-thanks']), B('Set up and sit', ['w-setup', 'p-dist', 'p-ready', 'l-high', 'c-shake'])),
  W(2, 'The relaxed hand', 'Hold the hands in a soft, curved shape over the drums and keep the wrists loose.', 'hands',
    'Say "soft hands" more than anything else this week. A relaxed hand is the secret of a good sound.',
    A('Soft hands', ['w-shake', 'b-say1', 'p-shape', 'p-ready', 'c-stretch']), B('Mirror play', ['w-fingers', 'p-mirror', 'p-ready', 'l-guess', 'c-shake'])),
  W(3, 'Na: the index finger', 'Play a clear, ringing Na on the kinar with the index finger, the ring finger resting, and lift at once.', 'na',
    'The most common problem is leaving the index finger down. Say "bounce, like a hot stove".',
    A('First sound: Na', ['w-wrist', 'b-say1', 's-na1', 's-na2', 'c-quiet']), B('Na with a beat', ['w-fingers', 'r-pulse', 's-na1', 's-na3', 'c-listen'])),
  W(4, 'Tin and Tun: the same finger, new places', 'Play Tin beside the syahi and Tun in the middle of it, and hear how they differ from Na.', 'tin',
    'Compare the sounds with eyes closed: bright, soft, deep. It trains the ear as much as the hand.',
    A('Tin and Tun', ['w-shake', 'b-say1', 's-tin', 's-tun', 'c-stretch']), B('Compare and pattern', ['w-rhyme', 'r-echo', 's-nina', 's-compare', 'c-quiet'])),
  W(5, 'Te: the closed tap', 'Play a closed Te and a dry pattern of Na and Te.', 'te',
    'A closed sound is the quiet one. If your child lifts the fingers, say "stay home".',
    A('Closed sounds', ['w-fingers', 'b-say1', 's-te', 's-rt', 'c-shake']), B('Right-hand patterns', ['w-rhyme', 'r-pulse', 's-compare', 's-dayan-solo', 'c-listen'])),
  W(6, 'The left hand: Ge', 'Play a deep, round Ge on the bayan with the heel of the palm resting on the skin.', 'ge',
    'The left hand is usually weaker. Be patient and keep the shoulder low.',
    A('The bayan bass', ['w-wrist', 'b-say2', 's-ge1', 's-ge2', 'c-stretch']), B('Bass and listening', ['w-shake', 'r-count', 's-ge1', 'l-high', 'c-quiet'])),
  W(7, 'Ke and the left-hand pattern', 'Play the dry slap Ke and the pattern Ge Ke Ge Ke.', 'ke',
    'Ke is a slap, not a smash. A soft, quick drop is enough.',
    A('Open and closed', ['w-fingers', 'b-say2', 's-ke1', 's-geke', 'c-shake']), B('Left-hand solo', ['w-rhyme', 'r-pulse', 's-geke', 's-bayan-solo', 'c-quiet'])),
  W(8, 'Dha: both hands together', 'Play Dha with both hands landing at the same moment.', 'dha',
    'Watch the hands, not the ears, at first: do they land together? Slow right down if not.',
    A('Dha begins', ['w-shake', 'b-say2', 's-dha1', 'r-click', 'c-stretch']), B('Dha and Ge', ['w-clap', 'r-padh', 's-dha1', 's-dhage', 'c-quiet'])),
  W(9, 'Dhin and Dha Dhin', 'Play Dhin, and alternate Dha and Dhin evenly.', 'dha',
    'Dhin and Dha sound alike to beginners. Ask your child to hear the difference.',
    A('Dhin', ['w-fingers', 'b-say2', 's-dhin1', 's-dhadhin', 'c-shake']), B('Pairs', ['w-clap', 'r-count', 's-dhadhin', 's-dhage', 'c-listen'])),
  W(10, 'Count with clap and wave', 'Count Keherwa aloud and show the clap on 1 and the wave on 5.', 'count',
    'Do the clapping with your child. It is the best way to learn tali and khali.',
    A('Tali and khali', ['w-clap', 'b-padh-keh', 'r-tali', 'r-sam', 'c-shake']), B('Say the cycle', ['w-rhyme', 'b-padh-keh', 'r-count', 'b-deva', 'c-quiet'])),
  W(11, 'Keherwa, slowly', 'Play the eight bols of Keherwa, slowly, with the parent clapping.', 'keherwa',
    'Slow is the goal. A clean, slow Keherwa beats a fast, messy one.',
    A('Your first theka', ['w-wrist', 'b-padh-keh', 's-both', 't-keh1', 'c-stretch']), B('Play with the click', ['w-clap', 'r-click', 't-keh1', 'r-slow', 'c-quiet'])),
  W(12, 'Keherwa, with the parent', 'Play Keherwa steadily for four rounds, soft and loud, and end on sam.', 'keherwa',
    'Let your child lead sometimes: they clap and you play a steady finger tap.',
    A('Steady and soft', ['w-fingers', 'b-padh-keh', 't-keh2', 'r-dyn', 'c-shake']), B('Mini-concert', ['w-namaste', 't-keh3', 't-sam', 'm-show', 'c-thanks'])),
  W(13, 'Check-up 1', 'Play Keherwa for two rounds, say the bols first, and show the clap and wave.', 'keherwa',
    'Tick the check-up skills with a smile. Anything not ticked goes into the next month.',
    A('Skills check', ['w-wrist', 'r-padh', 't-keh2', 'm-piece1', 'c-quiet']), B('Show what you know', ['w-namaste', 't-keh3', 'm-check', 'm-show', 'c-journal']), { checkup: 1 }),
  // ---------------------------------------------------------------- PHASE 2
  W(14, 'Cleaner sounds', 'Make every right-hand sound clean and even.', 'na',
    'Pick one sound a week to polish: "Which sound was the best today?" is a lovely question.',
    A('Polish the sounds', ['w-shake', 's-compare', 's-na3', 's-nina', 'c-stretch']), B('Right-hand solo', ['w-rhyme', 'r-click', 's-dayan-solo', 'l-guess', 'c-quiet'])),
  W(15, 'Dadra: counting', 'Count Dadra aloud: clap on 1, wave on 4, with a gentle sway.', 'dadra',
    'Rock a little with your child. Dadra is a swing: ONE-two-three, FOUR-five-six.',
    A('Six beats', ['w-clap', 'b-padh-dad', 'r-count', 'r-sam', 'c-shake']), B('Clap and wave', ['w-fingers', 'b-padh-dad', 'r-tali', 't-dad1', 'c-quiet'])),
  W(16, 'Dadra: playing', 'Play Dadra slowly with the parent clapping.', 'dadra',
    'Dadra is a great one for singing along: hum a slow tune while your child plays.',
    A('Your second taal', ['w-wrist', 'b-padh-dad', 't-dad1', 's-dhadhin', 'c-stretch']), B('Dadra with a tune', ['w-clap', 'r-click', 't-dad1', 't-dad2', 'c-listen'])),
  W(17, 'Ge with a bend', 'Hear and begin to feel the bend of Ge, and keep both bayan sounds clean.', 'ge',
    'The bend takes months. Praise the effort, not the result. A teacher can show it best.',
    A('The bend', ['w-shake', 'b-say2', 's-ge2', 's-bend', 'c-stretch']), B('Left-hand play', ['w-fingers', 'r-pulse', 's-geke', 's-bayan-solo', 'c-quiet'])),
  W(18, 'Dha Ge patterns', 'Play Dha Ge, and Dha Dhin patterns, evenly.', 'dha',
    'Say the pattern aloud with your child first. The mouth is the quickest teacher.',
    A('Bouncy patterns', ['w-wrist', 'r-padh', 's-dhage', 's-dhadhin', 'c-shake']), B('Pattern and theka', ['w-rhyme', 'r-click', 's-dhage', 't-keh2', 'c-listen'])),
  W(19, 'Tirakita, slowly', 'Play Ti-Ra-Ki-Ta one sound at a time, with clear gaps.', 'tirakita',
    'Slow is the whole lesson. A child who can play it slowly can play it fast later.',
    A('Four sounds', ['w-fingers', 'r-padh', 's-tira1', 'r-slow', 'c-stretch']), B('Echo play', ['w-rhyme', 'r-echo', 's-tira1', 's-te', 'c-quiet'])),
  W(20, 'Tirakita, evenly', 'Play four equal Ti-Ra-Ki-Ta sounds in a beat.', 'tirakita',
    'Listen for evenness: four drops of rain. If the last note is late, slow down.',
    A('Even rain', ['w-wrist', 'r-padh', 's-tira2', 'r-click', 'c-shake']), B('Tirakita and Dha', ['w-fingers', 'r-echo', 's-tira2', 's-tira3', 'c-listen'])),
  W(21, 'Keherwa with feeling', 'Play Keherwa soft, loud, and stop on a signal.', 'keherwa',
    'Tell your child: "make it sound like a story". Music is feeling as well as notes.',
    A('Soft and loud', ['w-shake', 'r-dyn', 't-keh2', 'r-stop', 'c-stretch']), B('Sing along', ['w-clap', 't-keh3', 'm-sargam', 'r-click', 'c-quiet'])),
  W(22, 'Teentaal: counting', 'Count Teentaal aloud: clap on 1, 5 and 13 and wave on 9.', 'count',
    'Sixteen beats feels long. Break it into four small groups of 4.',
    A('Sixteen beats', ['w-clap', 'b-padh-teen', 'r-count', 'r-tali', 'c-shake']), B('Find sam', ['w-rhyme', 'b-padh-teen', 'r-sam', 'l-tali', 'c-quiet'])),
  W(23, 'Teentaal: first lines', 'Play the first two lines of Teentaal with Dha and Dhin.', 'teentaal',
    'Spend the whole session on the first four beats if needed. They are the foundation.',
    A('Line by line', ['w-wrist', 'b-padh-teen', 't-teen1', 's-dhadhin', 'c-stretch']), B('Slow loop', ['w-fingers', 'r-click', 't-teen1', 'r-slow', 'c-quiet'])),
  W(24, 'Teentaal: all four lines', 'Play all sixteen beats, with the khali line, slowly.', 'teentaal',
    'The third line (Tin, Tin, Ta, Ta) is lighter: it has no bayan. Listen for the change.',
    A('The whole taal', ['w-shake', 'b-padh-teen', 't-teen2', 'r-stop', 'c-stretch']), B('Sam again', ['w-clap', 'r-click', 't-teen2', 't-sam', 'c-listen'])),
  W(25, 'Teentaal: slow and steady', 'Play Teentaal for two rounds without losing sam, soft and loud.', 'teentaal',
    'Record a round and listen together. Children love hearing themselves.',
    A('Steady Teentaal', ['w-wrist', 'r-padh', 't-teen2', 'r-dyn', 'c-shake']), B('Record and play', ['w-namaste', 't-teen3', 'm-record', 'm-show', 'c-thanks'])),
  W(26, 'Check-up 2', 'Play Teentaal slowly for one round and Dadra for two rounds.', 'teentaal',
    'Tick the check-up skills with a smile. Skills not yet ticked go into the next month.',
    A('Skills check', ['w-wrist', 'r-padh', 't-teen3', 'm-piece2', 'c-quiet']), B('Show what you know', ['w-namaste', 't-dad1', 'm-check', 'm-show', 'c-journal']), { checkup: 2 }),
  // ---------------------------------------------------------------- PHASE 3
  W(27, 'Jhaptaal: counting', 'Count Jhaptaal aloud: 2 + 3 + 2 + 3, clap on 1, 3 and 8, wave on 6.', 'jhaptaal',
    'Count the groups of 2 and 3 first, without bols. Then add the bols.',
    A('Uneven groups', ['w-clap', 'b-padh-jhap', 'r-count', 'r-tali', 'c-shake']), B('Say the cycle', ['w-rhyme', 'b-padh-jhap', 'r-sam', 'l-tali', 'c-quiet'])),
  W(28, 'Jhaptaal: playing', 'Play Jhaptaal slowly with the parent clapping.', 'jhaptaal',
    'The lilt of 2 + 3 + 2 + 3 comes with time. Just keep the groups clear.',
    A('Jhaptaal begins', ['w-wrist', 'b-padh-jhap', 't-jhap1', 's-dhin1', 'c-stretch']), B('The whole cycle', ['w-fingers', 'r-click', 't-jhap2', 'r-slow', 'c-quiet'])),
  W(29, 'Teentaal: a little faster', 'Play Teentaal a little faster and keep every sound clean.', 'teentaal',
    'A "little faster" is enough. Never move to a speed where the sound gets messy.',
    A('Brisk Teentaal', ['w-shake', 'r-padh', 't-teen3', 'r-click', 'c-stretch']), B('Switch and listen', ['w-clap', 't-teen2', 't-switch', 'l-spot', 'c-listen'])),
  W(30, 'Soft and loud', 'Play soft and loud with control in Keherwa and Dadra.', 'na',
    'Ask for a whisper, then a shout. Control is more fun than volume.',
    A('Dynamics', ['w-wrist', 'r-dyn', 's-na3', 't-keh2', 'c-shake']), B('Dynamics in Dadra', ['w-rhyme', 'r-dyn', 't-dad1', 'l-guess', 'c-quiet'])),
  W(31, 'Ektaal: counting', 'Count Ektaal aloud in six groups of 2, with the claps and waves.', 'ektaal',
    'Markings of Ektaal differ in some schools. Follow your teacher if you have one.',
    A('Twelve beats', ['w-clap', 'b-padh-ek', 'b-deva', 'r-count', 'c-shake']), B('Say the cycle', ['w-rhyme', 'b-padh-ek', 'r-tali', 'r-sam', 'c-quiet'])),
  W(32, 'Ektaal: playing', 'Play Ektaal slowly, keeping the four equal sounds in Ti-Ra-Ki-Ta.', 'ektaal',
    'Say the tirakita parts aloud many times before playing them.',
    A('Ektaal begins', ['w-wrist', 'b-padh-ek', 't-ek1', 's-tira2', 'c-stretch']), B('The whole cycle', ['w-fingers', 'r-click', 't-ek2', 'r-slow', 'c-quiet'])),
  W(33, 'Fills and tirakita', 'Add a Tirakita to a theka, evenly and in time.', 'tirakita',
    'Choose one place in the cycle for a fill, and always play it there.',
    A('Fill in the theka', ['w-shake', 'r-padh', 's-tira3', 't-keh2', 'c-stretch']), B('Fill in Teentaal', ['w-clap', 'r-echo', 's-tira3', 't-teen2', 'c-listen'])),
  W(34, 'Sam awareness', 'End a theka on sam, on a signal, every time.', 'tihai',
    'Make it a game: the parent says "now!" and the child lands on the next sam.',
    A('Feel the one', ['w-wrist', 'r-sam', 't-sam', 't-keh3', 'c-shake']), B('Stop and start', ['w-clap', 'r-stop', 't-sam', 't-switch', 'c-quiet'])),
  W(35, 'Tihai: say and clap', 'Say and clap a tihai in 3 + 1 + 3 + 1 + 3 beats.', 'tihai',
    'It is a counting puzzle. Take your time and enjoy the click when it lands on sam.',
    A('The three phrases', ['w-fingers', 't-tihai1', 'r-count', 'r-padh', 'c-stretch']), B('Land on sam', ['w-clap', 't-tihai1', 'r-sam', 'l-tali', 'c-quiet'])),
  W(36, 'Tihai: play it', 'Play a tihai in Keherwa and land the last Dha on sam.', 'tihai',
    'If it lands a beat off, count the rests out loud. The mistake is almost always a rest.',
    A('First tihai', ['w-wrist', 't-tihai1', 't-tihai2', 'r-slow', 'c-shake']), B('Tihai and theka', ['w-clap', 't-keh2', 't-tihai2', 'm-record', 'c-thanks'])),
  W(37, 'Accompany a song', 'Keep a steady taal while someone hums or sings.', 'dadra',
    'Singing and tabla together is the heart of the tradition. Enjoy it more than you worry.',
    A('Support the singer', ['w-shake', 'm-sargam', 't-dad2', 'r-dyn', 'c-stretch']), B('A little concert', ['w-clap', 'm-accomp', 't-keh3', 'm-show', 'c-quiet'])),
  W(38, 'Teentaal with confidence', 'Play Teentaal evenly and add a Tirakita fill.', 'teentaal',
    'Notice how much steadier it has become. Tell your child what you heard.',
    A('Confident Teentaal', ['w-wrist', 'r-padh', 't-teen3', 's-tira3', 'c-shake']), B('Switch and record', ['w-fingers', 't-teen2', 't-switch', 'm-record', 'c-listen'])),
  W(39, 'Check-up 3', 'Play Jhaptaal and Teentaal and a simple tihai.', 'jhaptaal',
    'Tick the check-up skills with a smile. Not-yet skills stay on the plan.',
    A('Skills check', ['w-wrist', 'r-padh', 't-jhap2', 'm-piece3', 'c-quiet']), B('Show what you know', ['w-namaste', 't-teen2', 'm-check', 'm-show', 'c-journal']), { checkup: 3 }),
  // ---------------------------------------------------------------- PHASE 4
  W(40, 'Speed with clarity', 'Play the right-hand sounds quickly without losing clarity.', 'na',
    'Faster is only better if it is still clean. Slow down the moment it gets messy.',
    A('Fast and clean', ['w-shake', 's-compare', 's-dayan-solo', 't-teen3', 'c-stretch']), B('Click and loop', ['w-rhyme', 'r-click', 't-keh2', 'r-slow', 'c-quiet'])),
  W(41, 'Quick sounds', 'Play Ti-Ra-Ki-Ta evenly at a medium speed and slot it into a theka.', 'tirakita',
    'Short, daily practice beats long, tired practice. Ten minutes of tirakita is plenty.',
    A('Faster tirakita', ['w-fingers', 's-tira2', 's-tira3', 'r-click', 'c-shake']), B('Tirakita in a taal', ['w-rhyme', 'r-echo', 's-tira3', 't-teen2', 'c-listen'])),
  W(42, 'A kayda-style pattern', 'Play a simple theme, then change one part, staying in time.', 'dha',
    'Real kaydas come from a guru. This is a first taste of "theme and variation".',
    A('Theme and change', ['w-wrist', 'r-padh', 't-kayda', 's-dhage', 'c-stretch']), B('Kayda and theka', ['w-clap', 't-kayda', 't-keh2', 'l-spot', 'c-quiet'])),
  W(43, 'Theme and variations', 'Play the theme and two variations without losing the beat.', 'dha',
    'Ask your child to tell you what changed. Understanding is the real skill.',
    A('Variations', ['w-shake', 'r-padh', 't-kayda', 'r-slow', 'c-stretch']), B('Record the variations', ['w-rhyme', 't-kayda', 't-teen2', 'm-record', 'c-quiet'])),
  W(44, 'A mukhda to sam', 'Lead into sam with a short mukhda and land it.', 'tihai',
    'The thrill is landing on sam. Make a little cheer when it does.',
    A('Lead to sam', ['w-wrist', 't-mukhda', 't-sam', 't-keh3', 'c-shake']), B('Mukhda and tihai', ['w-clap', 't-mukhda', 't-tihai2', 'r-stop', 'c-quiet'])),
  W(45, 'A tihai of your own', 'Make and play your own tihai that lands on sam.', 'tihai',
    'Let your child choose the phrase. Ownership brings joy.',
    A('Own tihai', ['w-fingers', 't-tihai3', 't-tihai1', 'r-count', 'c-stretch']), B('Check and record', ['w-clap', 't-tihai3', 't-tihai2', 'm-record', 'c-quiet'])),
  W(46, 'A solo in a taal', 'Play a short solo: theka, your own 4-beat phrase, theka again.', 'teentaal',
    'Keep the solo short and finish with a smile. The theka is the safe home.',
    A('Your own phrase', ['w-shake', 'm-own', 'm-solo', 't-teen2', 'c-stretch']), B('Solo and record', ['w-rhyme', 'm-own', 'm-solo', 'm-record', 'c-quiet'])),
  W(47, 'Listening ears', 'Listen to real tabla, find sam and notice the two drums.', 'meet',
    'This week is about enjoying music together. Put on a recording and listen.',
    A('Listen and find', ['w-namaste', 'l-live', 'l-tali', 'l-spot', 'c-listen']), B('Guess and play', ['w-clap', 'l-guess', 't-switch', 't-teen3', 'c-quiet'])),
  W(48, 'Perform for the family', 'Play a short piece for family or friends, with namaste and a bow.', 'keherwa',
    'Invite just a few people. Let your child choose the piece and the order.',
    A('Plan and play', ['w-namaste', 'm-show', 't-teen3', 'r-dyn', 'c-thanks']), B('Play along', ['w-clap', 'm-accomp', 't-dad2', 'm-show', 'c-quiet'])),
  W(49, 'Polish your pieces', 'Polish Teentaal, tihai, Jhaptaal and Ektaal.', 'teentaal',
    'Pick one thing to improve for each piece. Keep the rest as it is.',
    A('Polish and record', ['w-wrist', 'm-record', 't-teen3', 't-tihai2', 'c-stretch']), B('Four taals', ['w-rhyme', 'm-piece3', 't-ek2', 't-jhap2', 'c-quiet'])),
  W(50, 'Recital preparation', 'Practise the recital order: namaste, Teentaal, tirakita, tihai, bow.', 'tihai',
    'Rehearse the whole thing once, then stop. Over-practising before a recital causes nerves.',
    A('The recital order', ['w-shake', 'm-piece4', 't-tihai2', 's-tira3', 'c-stretch']), B('Rehearse and record', ['w-clap', 'm-piece4', 'm-record', 'r-stop', 'c-quiet'])),
  W(51, 'Rehearse and rest', 'Run through the recital and give the hands a little rest.', 'teentaal',
    'A rested hand plays better. Keep sessions short this week.',
    A('Run through', ['w-namaste', 'm-piece4', 't-teen3', 't-sam', 'c-shake']), B('Mini-concert', ['w-clap', 'm-show', 'm-solo', 'r-dyn', 'c-thanks'])),
  W(52, 'Final check-up and recital', 'Play the recital piece: namaste, Teentaal four rounds, tirakita, tihai on sam, and bow.', 'teentaal',
    'Celebrate the year. Listen to a recording from week 1 and notice the difference.',
    A('Final skills check', ['w-wrist', 'r-padh', 't-teen3', 'm-piece4', 'c-quiet']), B('Recital day', ['w-namaste', 't-teen3', 'm-check', 'm-show', 'c-journal']), { checkup: 4 }),
];

export const CHECKUPS = {
  1: ['Sits cross-legged (or on the heels) with a straight back', 'Names the dayan, bayan, syahi, maidan and kinar', 'Plays Na, Tin, Tun and Te with a clear difference between them', 'Plays Ge and Ke on the bayan', 'Plays Dha and Dhin with both hands together', 'Says "Dha Ge Na Ti Na Ka Dhi Na" aloud with a clap on 1 and a wave on 5', 'Plays Keherwa slowly for 2 rounds with the parent clapping (a short piece)'],
  2: ['Plays a steady, even Keherwa for 4 rounds', 'Says and claps Dadra and Teentaal with the correct tali and khali', 'Plays Dadra for 2 rounds', 'Plays Tirakita slowly and evenly', 'Plays Teentaal slowly for 1 round with the parent clapping (a short piece)', 'Plays soft and loud without changing speed', 'Puts the tabla away and covers it without being asked'],
  3: ['Plays Teentaal evenly and keeps the count', 'Plays Jhaptaal for 2 rounds', 'Says and claps Ektaal with its claps and waves', 'Lands a Keherwa tihai on sam (a short piece)', 'Keeps a taal steady while someone sings or hums', 'Finds sam in a recording', 'Records a round and says one thing to improve'],
  4: ['Plays Teentaal for 4 rounds without losing sam', 'Plays Ektaal or Jhaptaal for 2 rounds', 'Plays Tirakita evenly at a medium speed', 'Plays a tihai that lands on sam', 'Plays a short solo of their own (a short piece)', 'Plays a mini-recital for family with namaste and a bow', 'Tells what they love about tabla'],
};

export function sessionMinutes(session) { return session.blocks.reduce((a, b) => a + b.mins, 0); }

// A shorter version (about 25 minutes): warm-up (4), the first main block (10), the last main block (8) and a short cool-down (3).
export function shortVersion(session, DRILLS) {
  const kind = (b) => DRILLS[b.id].kind;
  const mains = session.blocks.filter((b) => kind(b) !== 'warmup' && kind(b) !== 'cooldown');
  const pick = mains.length > 1 ? [mains[0], mains[mains.length - 1]] : mains;
  return [
    ...session.blocks.filter((b) => kind(b) === 'warmup').map((b) => ({ id: b.id, mins: 4 })),
    ...pick.map((b, k) => ({ id: b.id, mins: k === 0 ? 10 : 8 })),
    ...session.blocks.filter((b) => kind(b) === 'cooldown').map((b) => ({ id: b.id, mins: 3 })),
  ];
}
