// Rules and parent guidance, in plain language. Taekwondo has several styles and federations (WT / World Taekwondo, ITF, national and club
// rules), and children's formats differ from adult ones. What follows is a general, WT-style summary. ALWAYS check your club or federation.
export const RULES = [
  { id: 'what', title: 'What this tool teaches (and what it does not)', scene: 'dojang', items: [
    'This tool teaches technique, footwork, forms (poomsae), conditioning and games for children aged 6 to 14, practised with a parent at home.',
    'It does NOT replace a qualified instructor. Real sparring (kyorugi) should happen only in a club with a qualified instructor, proper mats and gear.',
    'In this plan, partner work means no-contact or light-controlled-contact drills on a kick shield or a hand pad held by a parent. Children never hit each other.',
    'The belt levels are only loose guides. Every club and federation has its own syllabus and gradings. This tool does not grade.',
    'Style notes: the moves here follow World Taekwondo (WT) names (for example Taegeuk poomsae). If your club teaches ITF, Kukkiwon or another style, follow your instructor where they differ.',
  ] },
  { id: 'manners', title: 'Etiquette (the way of respect)', scene: 'bow', items: [
    'Bow when you enter or leave the dojang, to the instructor, to the flag, and to your training partner before and after drills.',
    'Take shoes off before stepping on the mat. Keep the uniform (dobok) clean and the belt tied with a flat knot.',
    'Listen when the instructor (or parent coach) speaks. Answer clearly. Say "thank you" at the end of the class.',
    'Help others, share the space and the gear, and never laugh at a mistake. Respect, courtesy, perseverance, self-control and indomitable spirit are the classic tenets.',
  ] },
  { id: 'stances', title: 'Stances (seogi) in this plan', scene: 'ready', items: [
    'Charyeot: attention stance. Heels together, arms straight at the sides.',
    'Junbi: ready stance. Feet about hip width, fists low in front of the belt.',
    'Ap seogi: walking stance. One natural step long, hip width wide.',
    'Ap kubi: front stance. Longer and lower; the front knee is over the toes and the back leg is straight.',
    'Juchum seogi: horse-riding stance. Feet parallel, about one and a half shoulder widths apart, knees bent.',
    'Dwit kubi: back stance. For older children. Most of the weight on the back leg; the back foot turned out about 90 degrees.',
    'Gyeorugi stance: the sparring stance. Side-on, bouncy, hands up. Exact measures differ between clubs. Use the 3D lessons as a guide and check with your instructor.',
  ] },
  { id: 'techniques', title: 'Techniques named here', scene: 'apchagi', items: [
    'Jireugi: punch. Momtong jireugi is the middle (belly-height) punch.',
    'Makgi: block. Arae makgi (low), momtong makgi (middle), eolgul makgi (high).',
    'Chagi: kick. Ap chagi (front), dollyeo chagi (roundhouse), yeop chagi (side), naeryeo chagi (axe), dwi chagi (back). The axe and back kicks are for older children only, with care.',
    'Poomsae: a pattern of blocks, punches and kicks done on a line against imaginary opponents. Taegeuk il-jang is the first of the WT patterns.',
    'Kihap: a short, strong shout from the belly to show spirit. Keep it short and never strain the throat.',
    'Korean counting: hana, dul, set, net, daseot, yeoseot, ilgop, yeodeol, ahop, yeol (1 to 10).',
  ] },
  { id: 'kidrules', title: 'Kids\' sparring and competition (overview)', scene: 'sparrules', items: [
    'Rules vary by federation, country, club and age group. The points below are typical, not official. Check your club or federation.',
    'Children usually spar on a marked mat area in full protective gear: chest guard, headgear, mouthguard, groin guard, shin guards, forearm guards and gloves.',
    'Points are usually for controlled, clean kicks and punches to the chest guard. Head kicks are often not allowed, or allowed only from a certain age. Check the rules for your child\'s age.',
    'The referee stops the match for a break, a fall or a rule breach. Children must stop right away when they hear the call.',
    'Dangerous actions are penalised: hitting the head when not allowed, hitting a fallen player, pushing, grabbing, or turning away. Control comes before points.',
    'No full-contact sparring is part of this plan. If your child joins a sparring class, the club will handle it with a qualified instructor.',
  ] },
  { id: 'not', title: 'What we never teach children here', scene: 'sparrules', items: [
    'No head strikes between children, no choking or joint locks, no throws unless on proper mats with an instructor, and no breaking boards or bricks.',
    'No forced splits and no pushing a stretch into pain. Growing bones need time.',
    'No kicks above the belly height with a partner. No kicks at a partner who is not holding a shield or pad.',
    'No fighting outside class. Taekwondo is about self-control.',
  ] },
  { id: 'belts', title: 'Belts and grading (overview)', scene: 'dojang', items: [
    'Colour belts usually go from white, through yellow, green, blue and red, to black, but the order and the number differ from club to club.',
    'Gradings are held by clubs or federations. This tool only suggests a rough match: Beginner as the first belts, Intermediate as the middle belts, Advanced as the later colour belts and the black-belt track.',
    'A belt is not a prize. It shows steady effort. Compare your child only to their own past self.',
  ] },
];

export const COMPARE = [
  ['', 'Young children (6 to 9)', 'Older children (10 to 14)'],
  ['Stances', 'Short holds, higher stances, lots of play', 'Lower stances, longer holds, back stance'],
  ['Kicks', 'Front kick, low roundhouse, slow side kick', 'Add axe and back kick with care, combinations'],
  ['Partner work', 'Pads and low shield, light touches', 'Shield rounds, control drills, shadow sparring'],
  ['Session pace', 'Short drills of 3 to 5 minutes', 'Drills of 5 to 10 minutes'],
  ['Competition', 'Fun events, forms and light-contact formats (check your rules)', 'Club events, kids\' sparring with an instructor'],
];

export const SETUP = [
  { title: 'Where to train', items: [
    'You need a clear square of at least 2 m by 2 m for stances, blocks and slow kicks. For kicks on a shield, give 3 m by 3 m.',
    'A foam puzzle mat or a thick yoga mat is best. Bare feet or grippy socks on a clean non-slip floor. Never train in bare socks on a polished floor.',
    'In a flat or an apartment: use a thick mat, do low and slow kicks, keep to daytime hours and warn the neighbours. In a society hall or courtyard check the surface first.',
    'Look up and round: ceiling fans, lights, shelves, glass and sharp furniture must be away from the kicking area.',
    'Use the 3D lessons "Training in a small space" and "Training outdoors" to see good set-ups.',
  ] },
  { title: 'What you need', items: [
    'A dobok (uniform) or loose cotton clothes. A belt is optional at home.',
    'A kick shield (body shield) and a pair of hand pads. A cushion or a folded mat works as a wall target.',
    'Cones or tape for footprints and lanes. A skipping rope, a timer and a water bottle.',
    'Protective gear for any partner drill with contact: groin guard, mouthguard, shin guards, forearm guards, chest guard, headgear. Check your club for exact requirements.',
  ] },
  { title: 'Safety first', items: [
    'Always warm up for 10 minutes before any kicking. Cold muscles are more likely to be injured.',
    'No head contact between children. Kick shields and pads are held at belly or chest height, never above the child\'s shoulders.',
    'Growing bodies: avoid forcing flexibility, avoid very long stance holds, and watch for knee or heel pain. Heel pain in a growing child (Sever\'s disease) and knee pain (Osgood-Schlatter) are common. Rest and see a doctor.',
    'Hydrate: a drink every 10 to 15 minutes, more in hot weather. Stop if the child is dizzy, flushed or very tired.',
    'Concussion: any knock to the head, or dizziness, headache, confusion or vomiting after a fall, means stop at once and see a doctor. Do not restart training until cleared.',
    'Stop a drill if the child is in pain, loses balance often or is afraid. Make it easier or end the session.',
    'This tool is general coaching guidance, not medical advice. For any health concern, check with a doctor or a qualified instructor.',
  ] },
  { title: 'How to be a good home coach', items: [
    'Keep it short: one or two tips per session. Praise effort first, then give one simple fix.',
    'Use the same words every time ("knee up, snap, back, down"). Repeat them often.',
    'Hold the shield low and still. Make drills harder only after 7 or 8 out of 10 attempts are good.',
    'Let the child win sometimes. Games should end with a smile.',
    'Stop while it is still fun. A session that ends with a smile gets the child back next time.',
    'Right-handed children use the plans as written. For a left-handed child, mirror left and right.',
  ] },
  { title: 'Ages and how to adapt', items: [
    'Ages 6 to 8: shorter drills (3 to 5 minutes), more games, higher stances and lower kicks. Skip the axe kick, the back kick and the back stance.',
    'Ages 9 to 11: follow the plan as written. Add the "harder" tips when the "easier" version feels easy.',
    'Ages 12 to 14: add the "harder" tips and the older-kid kicks with care. Real sparring is for a club with an instructor.',
    'If your child is behind the plan, repeat a week. If ahead, jump to the next level with "Start at your level".',
  ] },
];
