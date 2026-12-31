// Parent guide, practice routine, buying and size guide, care and tuning, and safety. Plain words for a parent who does not play.
// Every section: id, title, scene (an optional 3D lesson), items (short paragraphs or tips).
export const TEACHER_NOTE = 'A teacher can correct what a screen cannot. If you can, book a few lessons with a guitar teacher, even once a month, and use this tool for the daily practice in between.';

export const PARENT = [
  { id: 'say', title: 'What to say', scene: 'parent', items: [
    'Use the finger numbers: "Which finger? Number 2. Which string? The fifth." The tool shows the numbers on the fingertips.',
    'Count out loud "1, 2, 3, 4". It is the best help a non-musician can give.',
    'Ask before telling: "Did every string ring? What do you hear?" Let your child find the buzz.',
    'Praise what they did, not who they are: "Your fingers stayed curved." "That change was smooth."',
    'Give one thing to fix at a time. Then stop on a good note.',
  ] },
  { id: 'listen', title: 'What to listen for', scene: 'em', items: [
    'A clear ring from every string of the chord. A dull "thunk" or a buzz means a finger is too far from the fret or is touching the next string.',
    'A steady beat. Tap your foot: does the strumming stay with it?',
    'Whether the guitar is in tune. If every chord sounds a little sour, tune first.',
    'A smooth change: the strum keeps going while the fingers move.',
    'Loud, soft and in between. Gentle playing is a skill.',
  ] },
  { id: 'sit', title: 'How to sit', scene: 'sit', items: [
    'A stool or a chair without arms, feet flat on the floor. A footstool helps small feet.',
    'The guitar waist rests on the right thigh (left thigh for a left-handed child with a left-handed guitar). The neck points left and a little up.',
    'Back tall, shoulders soft, head nodding down to look, not dropping.',
    'Sit in front and slightly to the side so that you can see the fretting hand.',
  ] },
  { id: 'long', title: 'How long', scene: 'warmup', items: [
    'Ages 6-8: 10 minutes a day is plenty. A 40-minute session twice a week can be split into two 20-minute halves with a break and a drink.',
    'Ages 9-14: the 40-minute sessions work well as they are. Add a 10-minute daily practice card on the other days.',
    'Short and often beats long and rare. Five calm minutes every day builds more than an hour once a week.',
    'If the fingers hurt, stop. If attention fades, change the drill or take a break.',
  ] },
  { id: 'fun', title: 'How to keep it fun', scene: 'sunrise', items: [
    'Let your child pick a tune to learn. The plan has room: swap a song drill for their choice.',
    'Play games: Freeze strum, Echo me, Chord bingo. They are in every week.',
    'Play with them: clap, sing, hum, or strum open strings while they play chords.',
    'Make a little concert at the end of each phase: for a toy, a grandparent, a friend.',
    'Keep the guitar out on a stand or a wall hook where it is easy to pick up.',
  ] },
  { id: 'slips', title: 'When it goes wrong', scene: 'change', items: [
    'Missed a change? Keep strumming, and try again on the next bar. Keep the beat going.',
    'Frustrated? Go back to something easy. Finish on a win.',
    'No practice this week? Restart at the same week. The plan will wait.',
    'Plateau? Slow down by 10 beats a minute. Clean beats fast.',
  ] },
];

export const SIZES = {
  title: 'Choosing the guitar',
  items: [
    ['Age 4-6, about 100-115 cm tall', '1/4 size guitar. Whole length about 73 cm. Scale about 43 cm.'],
    ['Age 6-8, about 115-130 cm tall', '1/2 size guitar. Whole length about 85 cm. Scale about 50 cm.'],
    ['Age 8-12, about 130-150 cm tall', '3/4 size guitar. Whole length about 96 cm. Scale about 58 cm. The 3D guitar in this tool is this size.'],
    ['Age 12 and over, 150 cm and above', 'Full size guitar. Whole length about 100 cm. Scale about 65 cm.'],
  ],
  notes: [
    'A guitar that is too big makes the stretch harder and the posture worse. Test: the child sits and reaches the first fret with a relaxed arm and curved fingers.',
    'Nylon-string (classical) guitars are gentler on young fingers and quieter. Steel-string guitars sound brighter but need stronger fingers and hurt more at first. For ages 6-10, start with nylon.',
    'Buy from a shop where a child can hold the guitar. A well-set-up cheap guitar beats a badly set up expensive one. Check the strings are not high above the fret board.',
    'Extras that help: a footstool, a pick pack (thin and medium), a clip-on tuner (optional, as the tool has reference tones), a spare set of strings, a gig bag or case, a music stand, a capo for later.',
    'A second-hand guitar is fine if the neck is straight and the strings sit low. Ask a teacher or a friend who plays to check it.',
  ],
};

export const CARE = [
  { id: 'tune', title: 'Tuning', scene: 'tune', items: [
    'Tune at the start of every practice. A guitar that is out of tune makes good playing sound wrong.',
    'In the 3D lesson Tuning by ear, or the Tuner panel in the Gear and care tab, press a string name to hear the reference tone. No microphone is needed.',
    'Thick to thin: E (6), A (5), D (4), G (3), B (2), E (1). Turn the peg slowly. Tighter is higher; looser is lower.',
    'New strings stretch for days. Tune often, and gently pull each string up away from the neck to help it settle.',
    'A clip-on tuner (about 500 rupees or a few dollars) helps a parent who cannot hear the difference. It is optional.',
  ] },
  { id: 'care', title: 'Care and strings', scene: 'care', items: [
    'Wipe the strings and neck with a soft dry cloth after playing.',
    'Keep the guitar out of sun, away from heaters and damp walls. Do not leave it in a hot car.',
    'Keep it in its case or on a stand or wall hook. A guitar leaning on a chair will fall.',
    'Change strings every few months, sooner if they sound dull, look rusty, or will not stay in tune. A teacher or a video can show how.',
    'If the guitar buzzes everywhere, a shop can "set it up" cheaply.',
  ] },
];

export const SAFETY = [
  { id: 'body', title: 'Safety and comfort', scene: 'sore', items: [
    'Fingertip soreness in the first weeks is normal. Sharp pain, a broken blister, or pain in the wrist, hand, elbow or shoulder means stop, rest, and ask a teacher or doctor.',
    'Take a break every 10-15 minutes for young children and every 20-25 for older ones. Shake out the hands, roll the shoulders.',
    'Keep the wrist straight, not sharply bent. Do not squeeze the neck. Keep the shoulders soft.',
    'Posture: back tall, feet flat, guitar in the same place each time. Use a footstool if the feet dangle.',
    'Hearing: acoustic guitars are not very loud, but keep the volume of this tool low and never use headphones at a high volume. Take a break if ears ring.',
    'Do not play through pain. No pain, more play.',
    'Strings can snap and spring back: keep faces away from the strings when tightening and use gentle turns.',
  ] },
];

export const ROUTINE = {
  title: 'A practice routine that works',
  steps: [
    ['1. Sit and tune', 'Two minutes. Feet flat, back tall, tune all six strings.'],
    ['2. Warm up', 'Two to five minutes. Shake out the hands, then the spider walk or a muted strum.'],
    ['3. One new thing', 'Five to ten minutes. The new chord, note or pattern from this week. Slow and clean.'],
    ['4. One old thing', 'Five minutes. Something already learned, to build confidence.'],
    ['5. Play for fun', 'Two to five minutes. A favourite tune or free strumming, with no rules.'],
    ['6. Finish', 'Wipe the strings, put the guitar on its stand, say one good thing.'],
  ],
  note: 'The 10-minute daily practice card on the This week tab is a short version of this. Do it on the days between sessions.',
};
