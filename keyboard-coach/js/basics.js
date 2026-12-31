// Plain-words content: music basics, note values, practice routine, parent guide, buying, care and safety.
// Each card: { title, intro?, items[], say?, scene? }

export const BASICS = [
  { title: 'The keyboard', scene: 'keys', intro: 'A 61-key keyboard has five octaves, from C2 to C7.', items: ['White keys are named with the letters C D E F G A B, then the pattern repeats.', 'Black keys come in groups of two and three. C is the white key just left of a group of two.', 'Left is low, right is high. Middle C is near the centre and is the thumb note for the right hand.', 'Black keys are sharps (#) or flats (b), you meet them later.'], say: 'Can you find a group of two black keys? The white key to its left is a C.' },
  { title: 'Finger numbers', scene: 'fingers', items: ['Thumb is 1, index 2, middle 3, ring 4, little finger 5, on both hands.', 'In music, a small number near a note tells you which finger to use.', 'Colours in this tool: red 1, orange 2, yellow 3, green 4, blue 5.'], say: 'Show me your finger number three.' },
  { title: 'C position', scene: 'middlec', items: ['Right hand: thumb on middle C, then D E F G under fingers 2 3 4 5.', 'Left hand: little finger on C below, thumb on G.', 'Five fingers, five notes, no stretching. Most beginner songs live here.'], say: 'Where does your thumb go? On middle C.' },
  { title: 'The staff and clefs', scene: 'reading', items: ['Music is written on five lines called the staff.', 'The treble clef (top) is mostly for the right hand; the bass clef (bottom) is for the left.', 'Middle C sits on a little line below the treble staff.', 'Lines (treble): E G B D F. Spaces: F A C E.'], say: 'Is the note on a line or in a space?' },
  { title: 'Beat and tempo', scene: 'rhythm', items: ['The beat is a steady pulse you can tap or clap.', 'Tempo is how fast the beat goes. Use the Tempo control to slow it down.', 'Count in before you start: 1 2 3 4, so you start together.'], say: 'Tap the beat on your knee while I play.' },
  { title: 'Chords', scene: 'chords', items: ['A chord is three or more notes played together.', 'Major chords sound bright, minor chords sound darker.', 'C is C E G. F is F A C. G is G B D. A minor is A C E.', 'Use fingers 1 3 5 on all of them: same shape, new place.'], say: 'Does this one sound happy or sad?' },
  { title: 'Loud, soft, smooth, bouncy', scene: 'touch', items: ['p (piano) is soft, mf is medium, f (forte) is loud.', 'Legato means smooth and joined. Staccato means short and bouncy.', 'Loudness comes from relaxed arm weight, never from a stiff finger.'], say: 'Can you make this sound like a whisper?' },
  { title: 'Sharps and flats', scene: 'blacks', items: ['A sharp raises a note to the next key on the right; a flat lowers it to the next key on the left.', 'Most black keys have two names: C sharp is also D flat.', 'G major uses F sharp. It is the first new key to learn.'], say: 'Sharp goes up, flat goes down.' },
];

export const VALUES = [
  ['Note', 'Name', 'Beats', 'Say it'],
  ['Whole note', 'Semibreve', '4', '1 2 3 4'],
  ['Half note', 'Minim', '2', '1 2'],
  ['Quarter note', 'Crotchet', '1', 'ta'],
  ['Eighth note', 'Quaver', '1/2', 'ti-ti (two in a beat)'],
  ['Quarter rest', 'Crotchet rest', '1', 'silence, count it'],
  ['Dotted half', 'Dotted minim', '3', '1 2 3'],
];

export const PRACTICE = [
  { title: 'A simple daily routine', scene: 'practice', items: ['Same time every day, even if it is only ten minutes.', 'Warm up hands (2 min), play yesterday\'s piece (3 min), practise the new thing (3 min), then play something for fun (2 min).', 'Play slowly first. Slow is the fastest way to learn.', 'Loop the hard bar rather than starting from the top every time.', 'End on a high note: finish with a favourite piece.'] },
  { title: 'When the child does not want to practise', items: ['Shrink the task: "just one song".', 'Offer a choice: "which one first?".', 'Play a duet with your child: you hold a note while they play the tune.', 'Make a practice chart with stickers, and celebrate a week.', 'Take a day off without guilt. A rested child comes back happy.'] },
];

export const PARENT = [
  { title: 'What to say', scene: 'parent', items: ['"I like how round your fingers are."', '"Let\'s play it again, slower."', '"Which bar felt hardest? Let\'s loop it."', '"Can you play it for me like a whisper?"', 'Avoid "that was wrong". Say "let\'s try that part again".'] },
  { title: 'What to listen for', items: ['A steady beat, not speeding up and slowing down.', 'Even notes: not one loud, one quiet by accident.', 'Clean starts: all fingers landing together in chords.', 'Gaps: do they pause before a hard note? Slow down there.', 'A relaxed sound: no banging, no tension.'] },
  { title: 'What to look at', scene: 'sit', items: ['Back tall, shoulders down, feet flat.', 'Wrists level, not drooping or lifted.', 'Fingers curved, fingertips on the keys.', 'The correct finger number, not "whichever finger is closest".', 'A face that is relaxed. A frown means the task is too hard.'] },
  { title: 'How to sit with your child', scene: 'parent', items: ['Sit a little behind and to one side so you can see the hands and the screen.', 'You do not need to read music. Watch the 3D hands and compare.', 'Let your child try before you correct. One tip at a time.', 'Put your phone away. Your attention is the best reward.'] },
  { title: 'How long and how often', items: ['Ages 6 to 8: 10 to 15 minutes, most days. Ages 9 to 14: 15 to 25 minutes.', 'Two guided sessions a week of about 40 minutes, plus a ten-minute card on the other days.', 'Rest days are fine. Short and often beats long and rare.', 'Stop before tiredness shows.'] },
  { title: 'Keep it fun', items: ['Let your child choose some songs.', 'Play duets: you play one note, they play the tune.', 'Hold a mini concert every few weeks for family.', 'Celebrate effort. Tick off weeks together.', 'A teacher can correct what a screen cannot. If your child loves it, book a few lessons.'] },
];

export const BUY = [
  { title: 'Which keyboard to buy', scene: 'small', items: ['A 61-key keyboard is enough for the first years and fits in a small room.', 'Choose touch-sensitive keys (so soft and loud sound different).', 'A sustain pedal input is useful later but optional at first.', 'A digital piano with 88 weighted keys is better for long-term study, but costs more and takes space.', 'A music stand and a stable X-stand or table are worth having.'] },
  { title: 'Size and set-up for a child', scene: 'bench', items: ['Keys should be at elbow height, so forearms are level.', 'A fixed stool or adjustable bench, not a swivel chair.', 'A footrest (box or books) if the feet do not reach the floor.', 'Light from the side or above, not behind the music.', 'A small mat or rug stops the stool from sliding.'] },
];

export const CARE = [
  { title: 'Care and cleaning', items: ['Wipe the keys with a barely damp soft cloth, then dry them. No sprays.', 'Keep the keyboard away from heat, direct sun and damp.', 'Cover it with a cloth when not in use to keep out dust.', 'Do not place drinks on or near the keyboard.', 'Check the power cable and the stand are secure before each practice.'] },
  { title: 'Tuning', items: ['A digital keyboard never needs tuning.', 'An acoustic piano needs tuning once or twice a year by a technician.', 'If a note sounds odd or sticks, ask a technician; do not open the case.'] },
];

export const SAFETY = [
  { title: 'Healthy hands, ears and back', scene: 'warmup', items: ['Hearing: keep the volume comfortable. If you cannot talk over it, it is too loud. Headphones at low volume only.', 'Wrists: keep them level and relaxed. Stop if there is any pain, tingling or numbness.', 'Posture: a tall back, shoulders down, feet flat. Lean forward from the hips, not by rounding the back.', 'Breaks: a short rest every 15 to 20 minutes. Shake out the hands and look away from the keys.', 'Warm up before and stretch gently after. Never force a stretch.', 'If pain continues, stop and see a doctor or a qualified teacher.'] },
];
