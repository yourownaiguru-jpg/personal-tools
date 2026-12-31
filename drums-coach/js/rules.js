// Plain-language guidance for parents. Original text. It is general guidance, not medical advice.
export const HEDGE = 'A teacher can correct what a screen cannot: posture, grip and tension are easiest to fix with a person in the room. Use this tool to practise between lessons, or to start at home before you find a teacher.';

// The parent guide: what to say, what to listen for, how to sit, how long, how to keep it fun.
export const PARENT = [
  { id: 'say', title: 'What to say', scene: 'parent', items: [
    'Praise effort and one specific thing: "Your hands sounded even on that one", not just "good job".',
    'Ask for one fix at a time. "Try it again with loose shoulders" is clear; a list of five is not.',
    'Use questions: "Which hand sounded louder?" or "Did the kick land with the hi-hat?" Children fix what they notice themselves.',
    'Count out loud with your child. Your voice is the metronome they trust most.',
    'If your child is stuck, say "slower" before anything else. Almost every problem gets easier at a slower tempo.',
    'End on something that went well, even if it was small.',
  ] },
  { id: 'listen', title: 'What to listen for', scene: 'single', items: [
    'Even: every note about as loud as the one before. A hand that is always quieter needs more height, not more force.',
    'Steady: the click and the beat stay together. If the child drifts ahead of the click, slow the click by 10 bpm.',
    'Together: kick and hi-hat that should land on the same beat sound like one hit. Two sounds mean a gap.',
    'Clean snare: a crisp crack. A dull thud usually means the stick is pressed into the head. Let it bounce.',
    'Quiet hi-hat: the hi-hat should be the quietest part of the beat.',
    'Relaxed breathing and a calm face. A held breath and a frown mean it is too hard right now.',
  ] },
  { id: 'sit', title: 'How to sit and where to watch', scene: 'parent', items: [
    'Sit a little behind and to the side (the parent\'s-eye view in the 3D lessons), where you can see the hands and the face but are not in the way.',
    'Watch in this order: sitting (back tall, hips a little higher than knees), shoulders (low), elbows (loose), grip (loose), then the sound.',
    'Look at the shoulders. If they creep up, the child is working too hard. Pause and shake it out.',
    'Do not hover over the kit. Keep a hand free to give a thumbs-up, to count, or to turn the click up and down.',
  ] },
  { id: 'long', title: 'How long and how often', scene: null, items: [
    'Two sessions a week of about 40 minutes follow the plan. For ages 6 to 8, 25 minutes is enough (use the short-on-time plan).',
    'On the other days, the 10-minute daily practice card keeps the hands and feet fresh. Little and often beats one long session.',
    'Take a break every 15 to 20 minutes: water, shake out the arms, and listen to something quiet.',
    'Skip a day if your child is tired or sore. A rested child learns faster.',
    'Slow progress is normal. Many weeks repeat a skill on purpose; a groove that feels easy is a groove that is ready for a faster click.',
  ] },
  { id: 'fun', title: 'How to keep it fun', scene: 'song', items: [
    'Start every session with a minute of free playing. Children who are allowed to make noise first listen better afterwards.',
    'Play along with songs your child loves (the click and the groove are the same, whatever the song).',
    'Turn practice into games: Simon says, mirror, stop and go, beat the clock, tempo ladder (the plan uses all of them).',
    'Let your child choose the last 5 minutes.',
    'Record a short clip every few weeks (audio is enough) and listen back together. Hearing progress is the best motivation.',
    'Plan a small concert for family. A date to aim for makes practice feel useful.',
  ] },
  { id: 'ages', title: 'Ages 6 to 8 and ages 9 to 14', scene: null, items: [
    'Ages 6 to 8: short blocks (5 minutes), many games, big praise, and a pad or a small kit that fits. Do not worry about the left foot yet.',
    'Ages 9 to 14: add counting aloud, reading the grid, the metronome, recording yourself and choosing songs to learn.',
    'Every drill in the plan shows an easier version for 6 to 8 and a harder one for 9 and up.',
    'Left-handed child? Mirror everything: left hand on the hi-hat, right hand on the snare, left foot on the kick. Set the kit up mirrored too.',
  ] },
];

// The practice routine: a ten-minute card for the days with no session.
export const ROUTINE = [
  { id: 'daily', title: 'The 10-minute daily practice card', scene: 'warm', items: [
    '2 minutes: shake out and wrist circles, then sit tall (the warm-up).',
    '4 minutes: this week\'s main technique on the pad or snare, slowly, with the click.',
    '3 minutes: this week\'s groove or game on the kit (or on the pad, if the neighbours are resting).',
    '1 minute: one thing you are proud of, and write a star on the week page.',
    'Phones and tablets away. Water nearby. The same time of day helps habits stick.',
  ] },
  { id: 'week', title: 'A good week', scene: null, items: [
    'Session A (about 40 minutes): technique and feet. Session B (about 40 minutes): grooves, play-along and games.',
    'Four more days of the 10-minute card. One day of rest.',
    'On the rest day, listen to music together and clap the beat.',
  ] },
];

// Buying and sizing guide.
export const BUY = [
  { id: 'start', title: 'What to buy first', scene: 'pad', items: [
    'A practice pad and a pair of sticks is the best first purchase. A pad is quiet, cheap, and teaches the stroke better than a drum does.',
    'Add a kick practice pad or a pedal to practise the right foot if you can.',
    'Move to a real kit when your child plays steadily for a month and still asks for more.',
    'Try before you buy: a music shop will let a child sit at a kit. Check the throne, the pedals and the reach.',
  ] },
  { id: 'size', title: 'Size guide', scene: 'throne', items: [
    'Under about 125 cm tall (roughly ages 5 to 8): a junior kit with a 10 or 12 inch snare, a 16 inch kick, and a throne that goes low.',
    'About 125 to 150 cm (roughly ages 8 to 12): a junior or compact kit, or a full-size kit set up close, with the throne adjusted down.',
    'Over about 150 cm: a standard kit with a 14 inch snare and a 20 or 22 inch kick.',
    'Check the rule, not the age: with the feet on the pedals, the thighs should slope slightly down from the hips, and the sticks should reach the snare and hi-hat without stretching.',
    'An adjustable throne and pedals matter more than the brand.',
  ] },
  { id: 'electronic', title: 'Acoustic or electronic?', scene: 'ears', items: [
    'Electronic kits are quiet in the room (the sound goes to headphones) and good for apartments. Pads feel different from drums, so a few lessons on a real kit help.',
    'Acoustic kits sound and feel real, but they are loud. Use mesh heads or low-volume cymbals if the noise is a problem.',
    'A secondhand kit is a good start. Check the stands, the throne and the pedal chain.',
    'Sticks: size 7A or 5A wooden sticks suit most children. Lighter sticks bounce more easily.',
  ] },
  { id: 'extras', title: 'Other things to get', scene: 'ears', items: [
    'Ear protection (see the safety section). This is not optional.',
    'A drum rug or a non-slip mat so the kit does not creep.',
    'A metronome (this app has one) or a phone app.',
    'A drum key for tuning, and a soft cloth for the cymbals.',
    'A music stand or a clip for the notation grid.',
  ] },
];

// Care and tuning.
export const CARE = [
  { id: 'tune', title: 'Tuning in plain words', scene: 'kit', items: [
    'Tune with an adult. Use a drum key and turn each lug a quarter turn, working in a star pattern, until the head is evenly tight.',
    'Tap near each lug and listen: the pitch should be the same all the way round.',
    'Do not over-tighten. If the head dents or the sound gets higher and thinner than wanted, loosen it a little.',
    'If you are not sure, ask a teacher or a music shop to tune it once and then keep it that way.',
    'Tom pitches: smaller drums higher, bigger drums lower. The snare is tight and crisp.',
  ] },
  { id: 'clean', title: 'Keeping it in good shape', scene: 'kit', items: [
    'Wipe cymbals with a soft dry cloth. Do not use polish unless a shop tells you to.',
    'Check the sticks for cracks and splinters and swap them if damaged.',
    'Tighten the stand clamps by hand. Check the pedal chain and the spring once a month and add a drop of oil if it squeaks.',
    'Keep the kit away from heaters and damp walls, which warp the shells and rust the hardware.',
    'Replace drum heads when they are dented or dull, not before.',
  ] },
];

// Safety: hearing, wrists, posture, breaks, neighbours.
export const SAFETY = [
  { id: 'hearing', title: 'Hearing', scene: 'ears', items: [
    'Wear ear defenders or earplugs made for musicians whenever the kit is played. Drums are loud enough to damage young ears over time.',
    'Practise on a pad or a low-volume kit most of the time. Save the loud kit for short sessions.',
    'Play with a lower stick height and soft strokes. Quiet playing is a skill, and the quiet game teaches it.',
    'Headphones: with an electronic kit, keep the volume at a level where you can still hear someone speak.',
    'Take breaks. After a loud session, give the ears at least a quiet hour.',
    'If the ears ring, sound is muffled or your child complains of discomfort, stop and rest. If it does not clear, see a doctor.',
  ] },
  { id: 'wrists', title: 'Wrists, arms and hands', scene: 'warm', items: [
    'Warm up before every session (the warm-up drills) and cool down after.',
    'Loose grip, low shoulders. Tension is what hurts, not the drumming.',
    'Never play through pain. Pain in the wrist, elbow or shoulder means stop, rest, and talk to a teacher or a doctor.',
    'Do not add speed until it is relaxed. A tense fast hand is a risk.',
    'Keep sessions short for small children, and keep sticks in good shape.',
  ] },
  { id: 'posture', title: 'Posture and the seat', scene: 'throne', items: [
    'Hips a little higher than the knees, back tall, feet flat on the pedals, shoulders down.',
    'The kit comes to the child, not the other way round: move the snare, hat and cymbals in so there is no stretching.',
    'Re-check the posture at every break. A slouch means the child is tired.',
    'A throne with a solid base, set on a rug that does not slip.',
  ] },
  { id: 'breaks', title: 'Breaks and stopping', scene: null, items: [
    'A break every 15 to 20 minutes: water, shake out the arms, quiet listening.',
    'Stop if your child is tired, upset or in pain. A short happy session beats a long grumpy one.',
    'Keep fingers away from hi-hat clutches and pedal springs, and keep cymbal stands low for small children.',
    'Never let a child stand on the throne or lean on stands.',
  ] },
  { id: 'neighbours', title: 'Neighbours and apartments', scene: 'pad', items: [
    'Use a practice pad on a folded towel for most of the sessions. It is the quietest way to learn.',
    'Put a thick rug or a drum platform under the kit to stop the vibration reaching the floor below.',
    'Choose a time that suits the neighbours (not early morning, not late evening) and tell them in advance. Many are glad to hear a child learning.',
    'Mesh heads, low-volume cymbals and rods or foam practice sticks cut the noise a lot.',
    'An electronic kit with headphones is the quietest of all, though the kick pedal still thumps on the floor.',
    'Ask your building or society about any rules on practice hours.',
  ] },
];

// Setting up the practice space (a corner of a room, or a very small space).
export const SETUP = [
  { id: 'corner', title: 'A music corner at home', scene: 'throne', items: [
    'Pick a corner with a rug. Soft furnishings, curtains and bookshelves soak up the sound.',
    'Soft light and a window if you can. A child who feels comfortable plays better.',
    'Set the kit in the corner so the sound goes into the room, not at a thin wall.',
    'Keep a stool or chair at the side for the parent.',
    'A small shelf for sticks, a towel and a water bottle keeps the space tidy.',
  ] },
  { id: 'small', title: 'A small space', scene: 'pad', items: [
    'A practice pad on a table (or on a stand) fits in a small room and is the quietest set-up.',
    'Fold the kit away if it is a compact kit, or use an electronic kit.',
    'Mark where the throne and pedals go with tape so the set-up takes two minutes.',
    'Keep a clear 1 metre space beside the kit so the parent can sit close.',
  ] },
];

export const SECTIONS = [
  { id: 'parent', tab: 'Parent guide', title: 'The parent guide', blurb: 'You do not need to play. You need to sit close, count aloud, and notice a few things.', list: PARENT },
  { id: 'routine', tab: 'Practice', title: 'Practice routine', blurb: 'The 10-minute daily practice card and how a week fits together.', list: ROUTINE },
  { id: 'buy', tab: 'Buying guide', title: 'Buying and sizing', blurb: 'What to buy first, how to size a kit and what to skip.', list: BUY },
  { id: 'care', tab: 'Care and tuning', title: 'Care and tuning', blurb: 'Keep the kit sounding good.', list: CARE },
  { id: 'safety', tab: 'Safety', title: 'Safety: ears, wrists, posture and neighbours', blurb: 'Read this before the first loud hit.', list: SAFETY },
  { id: 'setup', tab: 'Set-up', title: 'Set up the space', blurb: 'A music corner or a small space.', list: SETUP },
];
