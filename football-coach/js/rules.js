// Rules and parent guidance, in plain language. Based on the IFAB Laws of the Game. Youth leagues change many details
// (pitch size, ball size, match length, number of players, offside, heading), so always check your own league or association.
export const RULES = [
  { id: 'pitch', title: 'The pitch and the ball', scene: 'pitch', items: [
    'A full pitch is about 100 m long and 64 m wide. Children play on smaller pitches with smaller goals.',
    'Lines: the long side lines are the touchlines, the short end lines are the goal lines. A line across the middle is the halfway line, with a centre circle and spot.',
    'At each end there is a goal area (the small box) and a penalty area (the big box) with a penalty spot 11 m from the goal line.',
    'Every line is part of the area it marks. A ball on the line is still in.',
    'Ball sizes: size 3 for under-8s, size 4 for about 8 to 12, size 5 from about 12. Use a lighter ball for little ones.',
    'Shin pads and proper shoes are needed in matches. No jewellery.',
  ] },
  { id: 'start', title: 'Starting and scoring', scene: 'restarts', items: [
    'A match starts with a kick-off in the middle of the pitch. The kick-off is also used after each goal and to start the second half.',
    'At a kick-off, all players are in their own half. The other team stays outside the centre circle until the ball is kicked. The ball must move to count as in play.',
    'A goal is scored when the WHOLE ball crosses the goal line, between the posts and under the crossbar.',
    'The team with the most goals wins. If the score is level it is a draw (in kids\' games, usually no extra time).',
    'Matches for adults have two halves of 45 minutes. Children play shorter games: for example 2 halves of 10 to 15 minutes for the youngest and 20 to 25 minutes for ages 9 to 11.',
  ] },
  { id: 'restarts', title: 'Out of play: throw-in, goal kick, corner', scene: 'restarts', items: [
    'The ball is out when the WHOLE ball crosses a touchline or goal line, on the ground or in the air.',
    'Over a touchline: THROW-IN to the other team (the team that did not touch it last).',
    'Over the goal line, last touched by the attackers: GOAL KICK for the defending team. Last touched by the defenders: CORNER KICK for the attackers.',
    'Throw-in: face the pitch, both feet on or behind the line and on the ground, throw with both hands from behind and over the head. You cannot score directly from a throw-in, and there is no offside.',
    'Goal kick: the ball is placed in the goal area and kicked from there; the other team must stay out of the penalty area until it is kicked.',
    'Corner kick: placed in the corner arc. The other team stays at least 9 m (about 10 yards) away. A goal can be scored directly from a corner.',
    'Some children\'s leagues use a kick-in (not a throw-in) for the youngest. Check your league.',
  ] },
  { id: 'fouls', title: 'Fouls, free kicks and penalties', scene: 'fouls', items: [
    'A foul is when a player kicks, trips, pushes, holds, charges or jumps at an opponent unfairly (carelessly, recklessly or with too much force), or deliberately touches the ball with the hand or arm.',
    'The other team gets a free kick where the foul happened. A DIRECT free kick can score straight into the goal. An INDIRECT free kick must touch another player first.',
    'If the defenders commit a foul inside their own penalty area, the attackers get a PENALTY KICK from the spot, with only the kicker and the goalkeeper. The goalkeeper must keep one foot on the goal line until the ball is kicked.',
    'The goalkeeper can use hands only inside their own penalty area. The keeper must not pick up a deliberate pass back from a team-mate\'s foot.',
    'Sliding tackles are not allowed in young children\'s games. A "tackle" should win the ball without hurting anyone.',
    'The referee may let play continue after a foul if the fouled team is in a good position (advantage).',
  ] },
  { id: 'cards', title: 'Cards and fair play', scene: 'fouls', items: [
    'A YELLOW card is a caution (a warning) for unsporting behaviour, arguing or repeated fouls.',
    'A RED card sends a player off the pitch for a serious foul, violent behaviour or a second yellow card.',
    'Many children\'s leagues use other awards, like green cards for fair play, or a time-out instead of a yellow card.',
    'Shake hands before and after the game. Respect the referee, the other team and your team-mates. Help a fallen player up.',
    'Parents on the sideline: cheer for good play from both teams and leave the coaching to the coach.',
  ] },
  { id: 'offside', title: 'Offside (Intermediate level, simplified)', scene: 'offside', items: [
    'Offside is for older children (roughly 10 and over). Small-sided games for little children usually have NO offside.',
    'A player is in an offside POSITION if, when the ball is played to them by a team-mate, they are in the opponents\' half and nearer to the goal line than both the ball and the second-last defender (the goalkeeper is usually the last one).',
    'Being level with the second-last defender is OK. You cannot be offside in your own half.',
    'Being in an offside position is not a foul by itself. It is only offside if you then play the ball or stop an opponent from playing it.',
    'There is no offside from a goal kick, a throw-in or a corner kick. The punishment is an indirect free kick to the other team.',
    'Tip: check when the PASS is played, not when you receive the ball.',
  ] },
  { id: 'kids', title: 'Kid formats: 3v3, 5v5, 7v7', scene: 'smallsided', items: [
    '3v3 (about ages 6 to 7): no goalkeepers, small goals, a pitch of about 20 m by 12 m. Everyone touches the ball a lot. No offside.',
    '5v5 (about ages 7 to 9): a pitch of about 30 m by 20 m, with or without a goalkeeper. Usually no offside.',
    '7v7 (about ages 9 to 11): a pitch of about 50 m by 30 m with a goalkeeper. Offside may be introduced at 10 or 11. Shapes like 2-3-1 or 3-2-1.',
    '9v9 and 11v11 come later (ages 11 and up). Always follow your local league\'s rules.',
    'Rotate players through all positions. Play more, drill less. Substitute often so everyone plays about the same.',
  ] },
  { id: 'safety', title: 'Heading: safety first', scene: 'safe', items: [
    'Do NOT practise heading with children under 12. Many football associations recommend no heading in training for under-12s. Follow your own association\'s youth heading guidance.',
    'From 12, heading is optional and should be gentle: a soft, light ball, a short underarm toss and only a few headers.',
    'Never head a hard, wet or heavy ball. Avoid heading if a child feels dizzy, has a headache or has had a knock to the head.',
    'If a child has a head knock, stop play and get a doctor. When in doubt, sit them out.',
    'No sliding tackles, no dangerous play, and goalposts must be fixed down or weighted so they cannot fall over.',
  ] },
];

export const COMPARE = [
  ['', '3v3', '5v5', '7v7', '11v11'],
  ['Typical ages', '6 to 7', '7 to 9', '9 to 11', '12 and up'],
  ['Players', '3 a side', '5 a side', '7 a side', '11 a side'],
  ['Pitch (about)', '20 x 12 m', '30 x 20 m', '50 x 30 m', '90 to 105 x 45 to 68 m'],
  ['Goalkeeper', 'No', 'Optional', 'Yes', 'Yes'],
  ['Offside', 'No', 'Usually no', 'Often no (10+ may start)', 'Yes'],
  ['Ball size', '3', '3 or 4', '4', '5'],
  ['Game length', '2 x 10 min', '2 x 12 to 15 min', '2 x 20 min', '2 x 30 to 45 min'],
  ['Skills to stress', 'Dribbling and fun', 'Passing and moving', 'Shape and positions', 'Roles and tactics'],
];

export const SETUP = [
  { title: 'A pitch at home or in your society', items: [
    'A real small pitch is about 20 m by 30 m. You do not need that: a garden, a park corner, a flat roof or a car-free yard works.',
    'Use cones, bags or water bottles as goals. Two cones 3 m apart make a goal. Two goals make a mini-pitch.',
    'Use 4 cones for a square (10 m by 10 m), or less in an apartment block (3 m by 3 m).',
    'A smooth, flat surface is best. Check for stones, glass, holes and wet patches before you start.',
    'Wall space is great for rainy days: wall passes, wall shots and first-touch practice.',
  ] },
  { title: 'Apartment blocks and society courts', items: [
    'Check the rules and talk to neighbours. Play at a sensible time and keep the noise low.',
    'Use a soft ball or a size 3 foam ball in tight spaces and near cars, windows and doors. Never use a hard ball against glass.',
    'Play away from cars, windows, children\'s play areas and the stairs. Put a cloth or mat on a hard floor for goalkeeper practice.',
    'A wall is your partner. Mark a target on the wall with chalk and kick against it, one-touch and two-touch.',
    'If space is tiny, stick to close control, sole taps, dribbling around cones and wall passes. Save shooting for a bigger space.',
    'Parking areas: keep a parent as a lookout for cars and bikes.',
  ] },
  { title: 'Equipment', items: [
    'A ball in the right size: size 3 for under-8s, size 4 for 8 to 12, size 5 for 12 and up. A lighter ball is better for beginners.',
    'Cones or markers (8 to 12 is plenty), a bib or two for teams, a whistle (optional), a stopwatch or a phone timer.',
    'Shoes: shoes with good grip for the surface. Football boots for grass, flat-soled shoes for hard courts. Shin pads for games.',
    'Water bottle, a small snack and sun protection. Optional: a small mat and a pair of goalkeeper gloves.',
  ] },
  { title: 'Safety', items: [
    'Always warm up before kicking. Cold muscles are more likely to be injured.',
    'No heading practice for under-12s. See the Rules tab for details. For 12+, it is optional and gentle (soft ball, short toss).',
    'No sliding tackles. No hard contact. Win the ball with the foot, not the player.',
    'Drink water often and rest in the heat. Play in the shade in the middle of the day, and stop if a child feels dizzy.',
    'Goalposts must be anchored or weighted. Never climb or hang on a goal.',
    'If a child has a head knock, stop and get a doctor. If something hurts, stop and see a doctor or a physiotherapist.',
    'Under-10s: keep sessions short, fun and varied. Avoid too much running or shooting. This tool is not medical advice.',
  ] },
  { title: 'How to be a good home coach', items: [
    'Keep it short: one or two tips per session. Praise effort first, then give one simple fix.',
    'Use the same words each time (for example "plant, point, pass"). Repeat them often.',
    'Let the child play. Lots of touches, small games and fun are better than long talks.',
    'Let the child win sometimes. Use handicaps so games stay close.',
    'Stop while it is still fun. A session that ends with a smile gets the child back next time.',
    'Right-footed children use the plans as written. For left-footed children, simply swap left and right.',
  ] },
  { title: 'Ages and how to adapt', items: [
    'Ages 6 to 8: shorter drills (3 to 5 minutes each), more games, a size 3 ball, a small pitch. Skip the hardest drills: long passes, offside, tricky turns.',
    'Ages 9 to 11: follow the plan as written. Add the "harder" tips when the "easier" version feels comfortable.',
    'Ages 12 and up: add the "harder" tips freely, play 7v7 or bigger, and bring in fitness work from the Advanced level.',
    'If your child is behind the plan, that is fine. Repeat a week. If ahead, jump to the next level using "Start at your level".',
  ] },
];
