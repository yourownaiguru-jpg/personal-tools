// Reference content, written in plain language for a parent who is not a musician. A guru can hear and correct what a screen cannot:
// this tool is a companion to a teacher, not a replacement. Finger choices differ a little between gharanas (schools); this shows common beginner versions.

export const HEDGE = 'Schools (gharanas) differ a little in finger choices and in how some bols are played. This tool shows the most common beginner way. If you have a teacher (guru), your teacher\'s way comes first.';

// the bols: what the hand does, how it sounds, and which sounds the buttons play (strokes are voices in synth.js)
export const BOLS_REF = [
  { bol: 'Na', alt: 'Ta', deva: 'ना', hand: 'Right', drum: 'Dayan', fingers: 'Index finger (2) on the kinar; ring (4) and little (5) fingers rest on the edge of the syahi', sound: 'Clear, singing and long', strokes: ['Na'], scene: 'na', open: true },
  { bol: 'Tin', alt: '', deva: 'तिन', hand: 'Right', drum: 'Dayan', fingers: 'Index finger (2) where the syahi meets the maidan; ring (4) and little (5) fingers rest on the edge of the syahi', sound: 'Ringing, softer and rounder than Na', strokes: ['Tin'], scene: 'tin', open: true },
  { bol: 'Tun', alt: 'Tu', deva: 'तून', hand: 'Right', drum: 'Dayan', fingers: 'Index finger (2) on the middle of the syahi, then lift; no other finger touches', sound: 'Deep, round and ringing', strokes: ['Tun'], scene: 'tun', open: true },
  { bol: 'Te', alt: 'Ti', deva: 'ते', hand: 'Right', drum: 'Dayan', fingers: 'Middle (3) and ring (4) fingers flat on the syahi, and stay', sound: 'Dry, closed, short', strokes: ['Te'], scene: 'te', open: false },
  { bol: 'Ge', alt: 'Ghe', deva: 'गे', hand: 'Left', drum: 'Bayan', fingers: 'Middle (3) and ring (4) fingers on the maidan beyond the syahi, heel of the palm resting; lift the fingers. Some schools use index and middle', sound: 'Deep, round bass that can bend up', strokes: ['Ge'], scene: 'ge', open: true },
  { bol: 'Ke', alt: 'Ka, Kat', deva: 'के', hand: 'Left', drum: 'Bayan', fingers: 'The whole flat hand slaps the head and stays', sound: 'Dry, flat, no ring', strokes: ['Ke'], scene: 'ke', open: false },
  { bol: 'Dha', alt: '', deva: 'धा', hand: 'Both', drum: 'Both', fingers: 'Na on the dayan + Ge on the bayan, at the same moment', sound: 'Big, full and warm', strokes: ['Na', 'Ge'], scene: 'dha', open: true },
  { bol: 'Dhin', alt: 'Dhi', deva: 'धिन', hand: 'Both', drum: 'Both', fingers: 'Tin on the dayan + Ge on the bayan, at the same moment', sound: 'Full, a little softer on top than Dha', strokes: ['Tin', 'Ge'], scene: 'dha', open: false },
  { bol: 'Ta', alt: '', deva: 'ता', hand: 'Right', drum: 'Dayan', fingers: 'Same as Na in this tool (right hand only, no bayan)', sound: 'Clear ring', strokes: ['Na'], scene: 'na', open: false },
  { bol: 'Ti Ra Ki Ta', alt: 'Tirakita', deva: 'तिरकिट', hand: 'Both', drum: 'Both', fingers: 'Four quick closed sounds in one beat: Ti (right, middle and ring), Ra (right, index), Ki (flat left hand), Ta (right, middle and ring). Versions vary; ask your guru.', sound: 'A quick, even run like four raindrops', strokes: ['Te', 'Re', 'Ke', 'Te'], scene: 'tirakita', open: false, seq: true },
];

export const SA_HELP = 'Sa is the note the dayan is tuned to. Pick the pitch that matches your dayan or the singer; the bayan sits an octave below.';

export const PARENT = [
  { title: 'What to say', items: [
    'Before playing: "Say it, then play it." Saying the bol out loud (bol padhant) is the tabla way, and it helps a lot.',
    'Praise the effort first: "I loved how soft your hand was." Then one small fix: "Now try the fingers a little more curved."',
    'Use short, friendly words: "tall back", "soft hands", "bounce", "listen".',
    'Ask questions instead of correcting: "Which sound rang longer, the first or the second?"',
    'When your child is stuck: "Let us slow it down to half speed."',
    'End on a success. Choose something your child can play well and finish with it.',
  ] },
  { title: 'What to listen for (even if you are not a musician)', items: [
    'Na, Tin and Tun should RING: a clear, singing sound that fades slowly. A dull "thud" means the finger stayed down.',
    'Tin should be softer and rounder than Na. Te should be DRY and closed.',
    'Ge should be a DEEP, round sound. Ke should be flat and dry.',
    'In Dha, the two hands should start at the SAME moment. If you hear two separate sounds, slow down.',
    'The beat should be STEADY like a clock. Tap your foot: if the child speeds up or slows down, mention it kindly.',
    'Every round should end on SAM, the first beat. The big Dha on sam should feel like landing at home.',
    'Use this tool\'s sound buttons to hear what each bol should sound like, then compare.',
  ] },
  { title: 'How to sit', items: [
    'Sit on the mat beside your child, a little in front, so you can see the hands and the drum tops. A low cushion is fine if the floor is hard.',
    'Sit tall too. Your child copies what you do.',
    'Keep a notebook and a pen. Write the date and one thing to praise.',
    'Put your phone away. Your full attention is the best gift.',
    'You do not need to be a musician: you are the counter, the clapper and the cheerleader. Learn the clap (tali) and the wave (khali).',
  ] },
  { title: 'How long and how often', items: [
    'Two sessions a week of about 40 minutes with you, plus a 10-minute daily practice card on the other days.',
    'Younger children (6-8) do better with shorter bursts: 3 or 4 blocks of 5 to 10 minutes with breaks. Use the "short on time" 25-minute plan on tired days.',
    'Older children (9-14) can do 40 minutes, but a break after 20 minutes helps.',
    'Fifteen minutes of calm practice is better than an hour of frustration. Stop while it is still fun.',
    'Regular is better than long: the same time most days builds the habit.',
  ] },
  { title: 'Keeping it fun', items: [
    'Play games: echo clapping, "guess the bol" with your eyes closed, and "find sam".',
    'Give the child a job: choose today\'s taal, press the click, or be the audience.',
    'Celebrate small wins with a sticker chart. The check-ups are celebrations, not tests.',
    'Let them play a favourite piece first, then work on new things, then finish with the favourite again.',
    'Invite family for a mini-concert once a month.',
    'Listen to real tabla music together. Let your child pick a favourite.',
  ] },
  { title: 'When it is hard', items: [
    'If your child gets frustrated, stop, shake out the hands, and go back to something easy and enjoyable.',
    'Plateaus are normal. A week with no visible progress is often followed by a jump.',
    'If it is not fun for many weeks, take a break and talk. Children love tabla more when they feel in control.',
    'Find a guru if you can. A teacher spots small things a screen cannot and builds the real tradition. This tool is the home companion.',
  ] },
];

export const BUY = [
  { title: 'Choosing a tabla for a child', items: [
    'Buy from a music shop or a tabla maker, or ask a teacher to help. Try to hear it before buying.',
    'A student set has a wooden dayan (right) and a metal bayan (left, copper, brass or steel), two cloth rings (chutta), cloth covers, and a small hammer. Look for all of these.',
    'For ages 6-10, a smaller set is easier to reach and play. Many shops sell child-sized dayan and bayan. Older children can use a standard size.',
    'The dayan is tuned to a note. Common student notes are around C to E. A teacher can suggest the note to suit your child or singer.',
    'Check the skin: even, clean, no cracks or dents, and a smooth black syahi in the middle with no flaking.',
    'Check the straps are tight and even and the wooden blocks are there on the dayan. The wood should not be cracked.',
    'Press the bayan gently: the metal should have no dents and sit steady on its ring.',
    'Avoid toy tablas that are not tuned. They sound wrong and teach the wrong ear.',
    'Do not worry about the most expensive. A plain, well-made student set is all that is needed.',
  ] },
  { title: 'The right height and distance', items: [
    'The child sits cross-legged on the mat. The drums sit on their rings about one forearm away from the knees.',
    'The dayan top should be about the height of the child\'s lap or a little higher. Raise a drum with a folded cloth if needed.',
    'Check every few weeks as the child grows.',
    'A child with very short arms may find the bayan stretch hard. A small cushion under each ring can help.',
  ] },
  { title: 'Other things you will need', items: [
    'A mat or rug and a folded blanket or cushion to sit on.',
    'A notebook for the practice diary.',
    'A dry cloth to wipe your hands and the skin tops.',
    'A small non-slip mat if your floor is smooth.',
    'A phone or device for this tool, so you can hear the sounds and use the click.',
    'Optional: a small tuning hammer (but learn from a teacher before using it).',
  ] },
];

export const CARE = [
  { title: 'Everyday care', items: [
    'Wash and dry your hands before playing. Oil, lotion and food are bad for the skin.',
    'Cover the tabla after each session with its cloth covers.',
    'Keep it in a dry, shady place, away from direct sun, damp walls, heaters and air-conditioner draughts.',
    'Place the drums upright on their rings. Do not stack other things on them. Never put a drink on the tabla.',
    'Carry the drums one at a time with both hands. Do not hold them by the straps.',
    'Keep the metal bayan clean and dry. Polish the metal gently if you like. Keep it away from damp.',
  ] },
  { title: 'Tuning (let a teacher begin)', items: [
    'The dayan is tuned by tapping the gajra (the braided ring) and the wooden blocks (gattha) with a small hammer. Tapping down tightens the skin and raises the note.',
    'Take tiny steps and listen. Over-tightening can tear the skin.',
    'The bayan is not tuned to a specific note. It is checked for a good, round bass.',
    'Ask a teacher or a tabla shop to do the first tuning and show you how. The 3D lesson "Care and tuning" shows where the taps go.',
    'Weather changes the tuning. After a damp spell, the note may go flat. Ask for help rather than tightening hard.',
  ] },
  { title: 'Look after the skin', items: [
    'Never scratch or scrape the syahi (the black patch). It is a delicate layer.',
    'Avoid hard hits with sharp nails. Keep the nails short.',
    'If the sound becomes dull, buzzing or sharp, ask for a check.',
    'Cracks, flaking or loose straps are signs to ask a teacher or a repair shop.',
  ] },
  { title: 'Respect for the instrument', items: [
    'The tabla is treated with respect in the tradition. Many families touch the drums and then the forehead before playing.',
    'Do not step over the drums or kick them. Sit calmly and greet the instrument and your teacher.',
    'Teach children that the tabla is an instrument, not a toy, and music is a gift.',
  ] },
];

export const SAFETY = [
  { title: 'Hands and wrists', items: [
    'Warm up the hands and wrists before every session (the "Shake out and stretch the hands" drill).',
    'Keep the hands soft and relaxed. Tension and force cause pain.',
    'If a finger, wrist or forearm hurts, STOP. Rest and try again later. Pain is a sign to change something. If it keeps coming back, ask a doctor.',
    'Short nails help. Long or sharp nails can hurt the fingers and the skin.',
    'Do not play hard to make a loud sound. Lift higher for loud, not harder.',
  ] },
  { title: 'Posture and the back', items: [
    'Sit tall with the back straight and shoulders low. A round back tires the arms.',
    'Sit on a folded blanket or cushion so the hips are a little higher than the knees. This eases the back and knees.',
    'If crossing the legs hurts, sit on the heels with a towel behind the knees, or on a low stool. Never force a stiff knee or ankle.',
    'Change the position between blocks and take a short walk.',
    'Do not hunch over the drums. Move the drums nearer instead of leaning forward.',
  ] },
  { title: 'Breaks and the day', items: [
    'Take a break of 2 minutes after every 15-20 minutes, and stand up and stretch.',
    'Drink water. Keep a small bottle away from the tabla (not on it).',
    'Stop if your child is tired or upset. It is fine to finish early.',
    'Avoid practising right after a heavy meal or very late at night.',
  ] },
  { title: 'Hearing and neighbours', items: [
    'The tabla is quiet compared to many instruments, but a hard, repeated Na near the ear can still be sharp. Keep the volume moderate.',
    'For apartments, play softly with the fingertips and agree on practice times with neighbours.',
    'When listening to recordings with headphones, keep the volume low.',
  ] },
  { title: 'Your child\'s body and feelings', items: [
    'Praise effort. Do not compare with other children.',
    'Growing children change quickly. Check the seating and drum height every few weeks.',
    'This tool gives general coaching guidance, not medical advice. If you worry about your child\'s hands, wrists or back, talk to a doctor.',
  ] },
];

export const ROUTINE = {
  intro: 'A good practice session is short, calm and the same every time. Here is the routine for the two 40-minute sessions, and the 10-minute daily card.',
  session: [
    ['0:00', 'Settle (5 min)', 'Mat out, tabla placed, hands washed. Namaste. Three breaths. Shake out and stretch the hands. Parent checks posture once.'],
    ['0:05', 'Say it (8-10 min)', 'Bol padhant: say the new bols aloud with claps, then look at the notation strip. Do not play yet.'],
    ['0:15', 'New sound or skill (12 min)', 'Learn or polish one stroke or pattern. Slow first, with the parent watching hands and listening for the right sound.'],
    ['0:27', 'Play with the taal (8-10 min)', 'Play a theka or a piece with the parent clapping tali and khali. Use the click if helpful. End on sam.'],
    ['0:37', 'Cool-down (5 min)', 'Quiet playing, a gentle hand stretch, cover the tabla, namaste. Tell the parent one thing you learned.'],
  ],
  daily: 'The 10-minute daily card for the other days has four steps: 2 min warm-up, 4 min the main skill of the week, 3 min a second skill or a favourite theka, 1 min shake and breathe. Your child can do it alone, with a parent nearby.',
  tips: [
    'Same time, same place, most days.',
    'Always say before you play.',
    'Slow is best. Use "Slow it down" and "Loop this bar" in the 3D lessons.',
    'End with something your child plays well.',
    'Tick the session done and add a sticker.',
  ],
};

export const FAQ = [
  ['Do we need a teacher?', 'A guru is the best way to learn tabla. This tool is a home companion that helps you practise between lessons, or begin if you cannot find a teacher yet. A teacher can correct what a screen cannot.'],
  ['My child is left-handed. Which drum goes where?', 'Most teachers teach the standard way (dayan on the right, bayan on the left) to every student, and both hands get trained. Some teachers swap the drums for a left-handed child. Ask your teacher. This tool shows the dayan on the right.'],
  ['The sound does not match my tabla.', 'The synthesised sounds are a guide. A real tabla has its own tuning and tone. Use the "Sa" chooser to match the pitch of your dayan.'],
  ['What age can we start?', 'Many children start at 6 or 7. The plan works from 6 to 14. Younger children use the "easier" version of each drill.'],
];
