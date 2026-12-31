// Rules and parent guidance, written in plain language. Rules follow the Badminton World Federation laws (rally scoring to 21).
export const RULES = [
  { id: 'scoring', title: 'Scoring', scene: 'scoring', items: [
    'Every rally scores a point for the side that wins it, whoever served.',
    'A game is won by the first side to 21 points, with a lead of at least 2.',
    'At 20–20 play on until one side leads by 2. At 29–29 the next point wins (so 30 is the most).',
    'A match is the best of 3 games. The winner of a game serves first in the next game.',
    'Change ends after each game, and in a third game when the leader reaches 11. There is a short break at 11 and between games.',
    'Young players often play one game to 11 or 15. Use whichever suits your child and say so before the game.',
  ] },
  { id: 'serve', title: 'The serve', scene: 'serve', items: [
    'Serve diagonally across the net, from inside your service box to the box opposite.',
    'Server and receiver must stay inside their boxes and not touch the lines until the serve is hit.',
    'Both of the server\'s feet must stay on the floor, still, until the shuttle is hit.',
    'The whole shuttle must be hit below the server\'s waist (the rules measure 1.15 m from the floor). For children, "below the belly button" is a good rule.',
    'The racket head must be pointing down at the moment of contact.',
    'The swing must be one smooth, continuous movement forward. No stopping, no waving the racket.',
    'The receiver must be ready. If the receiver is not ready the serve is a "let" and is replayed.',
  ] },
  { id: 'boxes', title: 'Which box? (singles)', scene: 'scoring', items: [
    'When the server\'s score is even (0, 2, 4 …) serve from the right box. When it is odd (1, 3, 5 …) serve from the left box.',
    'The receiver stands in the box diagonally opposite.',
    'If the server wins the rally, they score and serve again from the other box. If the receiver wins, they score and become the server.',
    'Singles uses the narrow court. The service box is long and narrow: it reaches the back line but not the side alleys.',
  ] },
  { id: 'doubles', title: 'Doubles', scene: 'dattack', items: [
    'Doubles uses the wide court (the side alleys are in). The service box is short and wide: the long service line is the inner line, 0.76 m from the back line.',
    'The pair that serves uses the same rule: the side\'s score even means serve from the right, odd means from the left.',
    'When the serving side wins a rally, the SAME server serves again and the two partners swap sides. When the receiving side wins, they become the serving side and nobody swaps.',
    'Only the player in the correct box serves. The player diagonally opposite receives.',
    'During a rally either partner may hit the shuttle (not twice in a row). After the serve is returned, partners can stand anywhere.',
  ] },
  { id: 'faults', title: 'Faults', scene: 'faults', items: [
    'The shuttle lands outside the lines. A shuttle that touches the line is IN.',
    'The shuttle goes under or through the net, or does not cross the net.',
    'The shuttle touches the ceiling, walls, a person or any other object.',
    'A player touches the net with the racket, body or clothes while the shuttle is in play.',
    'A player hits the shuttle twice in a row (a partner and the player hitting one after the other also counts).',
    'The shuttle is caught or carried on the racket and slung, instead of hit cleanly.',
    'A player reaches over the net to hit the shuttle before it has crossed. (Following through over the net after hitting on your own side is fine.)',
    'A player obstructs an opponent or makes a distracting noise on purpose.',
    'A server breaks a serve rule above.',
  ] },
  { id: 'let', title: 'Lets (replay the point)', scene: null, items: [
    'The serve is made before the receiver was ready.',
    'The shuttle gets caught on the net on its way over, or stays on the net.',
    'Something unexpected interrupts play, such as a shuttle from another court landing in yours.',
    'A "let" means the rally is replayed and the score does not change.',
  ] },
  { id: 'manners', title: 'Good manners', scene: null, items: [
    'Shake hands with your opponent at the end of the game and say "good game".',
    'Call the score clearly before every serve.',
    'Call a shuttle "out" only if you are sure. If you cannot tell, say it was good.',
    'Return a lost shuttle to the other side. Do not kick it.',
    'Praise your partner. Never blame them.',
  ] },
];

export const COMPARE = [
  ['', 'Singles', 'Doubles'],
  ['Players', '1 against 1', '2 against 2'],
  ['Court width', '5.18 m (narrow)', '6.1 m (wide)'],
  ['Side alleys', 'Out', 'In'],
  ['Serve box', 'Long and narrow', 'Short and wide'],
  ['Back line in a rally', 'Back line, same in both', 'Back line, same in both'],
  ['Back line for the serve', 'Outer back line', 'Inner line (0.76 m in)'],
  ['Where to stand', 'Middle of the court (base)', 'Front and back to attack, side by side to defend'],
  ['Skills to stress', 'Fitness, footwork, patterns', 'Teamwork, quick shots, net play'],
];

export const SETUP = [
  { title: 'The court at home or in your society', items: [
    'A full court is 13.4 m long and 6.1 m wide, with at least 1 to 2 m free around it. A ceiling over about 6 m is enough for children; the higher the better for clears.',
    'No lines? Use masking tape or chalk-safe tape. Use two colours: one for singles, one for doubles.',
    'No net? Tie a rope or string between two posts at about 1.55 m (1.3 m for under-9s is a good start).',
    'Small court? Mark a mini court, for example 9 m × 4 m, and use drops, drives, net shots and serves.',
    'Wall space is great for rainy days: wall rallies, shadow footwork and serve targets.',
  ] },
  { title: 'Equipment', items: [
    'Junior racket: a light one (about 80 to 90 g) with a short handle for ages 6 to 9, a standard light one from about 10. A racket that is too heavy teaches bad technique.',
    'Shuttles: nylon (plastic) shuttles last longest and are best outdoors or for beginners. Feather shuttles fly truthfully and are used in tournaments.',
    'Shoes: non-marking indoor court shoes with good grip. Avoid running shoes with thick soles; they can roll the ankle on sideways moves.',
    'Water bottle, a towel and a small snack. A tube of 10 to 12 shuttles is plenty for a feeding drill.',
    'Optional: cones or tape for markers, two hoops or towels for targets, a stopwatch or phone timer.',
  ] },
  { title: 'Outdoor courts and wind', items: [
    'Wind pushes a shuttle off line. Play across the wind or use a nylon shuttle in a gentle breeze.',
    'On a hard outdoor floor, wear well-fitted shoes and watch for wet or dusty patches.',
    'Bright sun makes high shuttles hard to see. Turn the court so the sun is not behind the shuttle.',
  ] },
  { title: 'Safety', items: [
    'Always warm up before hitting. Cold muscles are more likely to be injured.',
    'Keep racket swings away from other people. Stand at least two racket lengths apart.',
    'Never force a smash or a backhand if a shoulder, wrist, knee or back hurts. Stop and rest, and see a doctor or physiotherapist if it continues.',
    'Under-10s: keep smashes light and limited (about 20 per session). Technique matters more than power.',
    'Give plenty of water, and rest if the child is tired. Two sessions a week is a good balance with school and play.',
    'This tool is not medical advice. For any health concern, check with a doctor or a qualified coach.',
  ] },
  { title: 'How to be a good home coach', items: [
    'Keep it short: one or two tips per session. Praise effort first, then give one simple fix.',
    'Use the same words each time (for example "turn, trophy, hit"). Repeat them often.',
    'Feed at the same height and spot, slowly, so the child can succeed. Make it harder only after 7 or 8 out of 10.',
    'Let the child win sometimes. Use handicaps so games stay close.',
    'Stop while it is still fun. A session that ends with a smile gets the child back next time.',
    'Right-handed children use the plans as written. For left-handed children, simply mirror left and right.',
  ] },
  { title: 'Ages and how to adapt', items: [
    'Ages 6 to 8: shorter drills (3 to 5 minutes each), more games, smaller court, lower net, lighter shuttles and rackets. Skip the hardest drills: backhand overhead, net spin, round-the-head, flick serve.',
    'Ages 9 to 11: follow the plan as written. Add the "harder" tips when the "easier" version feels comfortable.',
    'Ages 12 and up: add the "harder" tips freely, play full-length games, and bring in fitness work from the Advanced level.',
    'If your child is behind the plan, that is fine. Repeat a week. If ahead, jump to the next level using "Start at your level".',
  ] },
];
