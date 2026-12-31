// Rules and parent guidance, in plain language. Karate rules, kids' formats and gradings differ between federations (for example the World Karate Federation, WKF)
// and between clubs and styles. This page gives general guidance and always says: check your club or federation.
export const RULES = [
  { id: 'what', title: 'What karate is', scene: 'dojo', items: [
    'Karate ("empty hand") is a Japanese martial art. Children usually practise three parts: kihon (basics: stances, punches, blocks, kicks), kata (forms: set patterns of moves) and kumite (partner practice).',
    'In this plan kumite means controlled, non-contact or pad drills only. There is no sparring between children and no head contact.',
    'Styles differ (for example Shotokan, Wado, Goju, Shito). Names and details change a little between styles and clubs. This plan uses common Shotokan-style names.',
  ] },
  { id: 'etiquette', title: 'Dojo etiquette', scene: 'dojo', items: [
    'Bow (rei) when you enter and leave the training floor, and to the teacher and your partner at the start and end of any drill.',
    'Arrive on time, with a clean gi, short nails and no jewellery. Tie your belt properly. Keep hair tied back.',
    'Listen when the teacher speaks. Do not talk during the bow or when a technique is shown.',
    'Many clubs say "oss" or "onegaishimasu" (please teach me) and "arigatou gozaimashita" (thank you very much). Follow what your club does.',
    'Look after the mats and the equipment. Help to clean the floor at the end.',
  ] },
  { id: 'belts', title: 'Belts and levels', scene: 'rei', items: [
    'Many clubs use coloured belts. Beginners often wear a white belt and move through yellow, orange, green, blue, purple and brown towards black. The order and the number of belts differ by club.',
    'In this plan the three levels map loosely to belt stages: Beginner (white to yellow or orange style basics), Intermediate (green, blue and purple style) and Advanced (brown and black-track style). The plan does not give grades.',
    'Gradings are run by your club or federation. Ask your teacher what is needed for each grade, and use the check-ups in this plan as home self-assessments only.',
  ] },
  { id: 'stances', title: 'The stances', scene: 'zenkutsu', items: [
    'Musubi-dachi (attention): heels together, toes out. Hachiji-dachi (natural stance): feet a shoulder-width apart, toes slightly out. Yoi: the ready position with fists at the belt.',
    'Zenkutsu-dachi (front stance): about two shoulder-widths long and one shoulder-width wide, front knee over the toes, back leg straight, weight about 60 percent on the front leg.',
    'Kiba-dachi (horse stance): feet about two shoulder-widths apart, toes forward, knees pushed out over the toes, back straight.',
    'Kokutsu-dachi (back stance): about 70 percent of the weight on the bent back leg, front leg long and light, back foot turned out about 90 degrees.',
    'Exact lengths and weight splits differ by style and club. Follow your instructor if they teach it differently.',
  ] },
  { id: 'techniques', title: 'Punches, blocks and kicks', scene: 'blocks', items: [
    'Oi-zuki: a stepping punch on the same side as the front foot. Gyaku-zuki: a reverse punch with the back hand.',
    'Blocks: age-uke (rising), soto-uke (outside), uchi-uke (inside) and gedan-barai (low).',
    'Kicks: mae-geri (front), mawashi-geri (roundhouse) and yoko-geri (side). Kids kick at belt height first. Never force a high kick: flexibility grows slowly.',
    'Hikite is the pulled-back fist at the hip. It balances the punch and trains the hips.',
  ] },
  { id: 'kata', title: 'Kata (forms)', scene: 'kata', items: [
    'A kata is a set pattern of blocks, punches and kicks done against imaginary opponents, following a path on the floor called the embusen.',
    'Many clubs teach Heian Shodan (also called Pinan Shodan) as a first kata. The moves in this tool are a general walk-through of a first-kata style. Your club\'s version may differ.',
    'Good kata has a clear start and end bow, strong stances, a calm breath and eyes that look where the technique goes.',
  ] },
  { id: 'kumite', title: 'Kumite for children', scene: 'kumite', items: [
    'Kumite is partner practice. Federations such as WKF run kids\' competition formats with strong limits on contact, protective gear and referees. These vary by age and country: check your club or federation.',
    'In this plan, kumite means non-contact drills: keeping the distance, a slow stopped punch, a slow block and bows. It does not include sparring.',
    'No head hits between children. No choking, joint locks or throws. No full-contact fighting.',
    'If your child wants to spar, find a qualified instructor and a club with proper gear, mats and supervision.',
  ] },
  { id: 'counting', title: 'Counting in Japanese', scene: 'counting', items: [
    '1 ichi, 2 ni, 3 san, 4 shi (or yon), 5 go, 6 roku, 7 shichi (or nana), 8 hachi, 9 ku (or kyu), 10 ju.',
    'Counting out loud helps breathing and timing. A kiai is a short, sharp shout from the belly at the end of a move.',
  ] },
  { id: 'competitions', title: 'Competitions and rules summary', scene: 'kumite', items: [
    'Kids\' competitions usually have kata and kumite events by age and belt. Kata is judged on stances, technique, timing, breath and focus. Kumite is scored for controlled techniques with limited contact.',
    'Rules about gear (mitts, shin and instep guards, chest protector, gum shield), allowed target areas and contact level differ by federation and by age. Always check the rules of your club or federation for your child\'s age.',
    'This tool does not prepare children for sparring. It teaches technique, shadow work, pad work and forms.',
  ] },
];

export const COMPARE = [
  ['', 'Kihon (basics)', 'Kata (forms)', 'Kumite (partner)'],
  ['What it is', 'Single techniques repeated', 'A set pattern of moves', 'Practice with a partner'],
  ['In this plan', 'Every session', 'From week 21', 'Non-contact drills from week 27'],
  ['Skills to stress', 'Stances, shape, balance', 'Timing, breath, focus', 'Distance, control, respect'],
  ['Equipment', 'None', 'None', 'Pads, mats (check your club for gear)'],
  ['Safety note', 'Warm up and keep joints soft', 'Learn slowly with footprints', 'Light touch or no touch, parent close by'],
];

export const SETUP = [
  { title: 'Space at home or in your society', items: [
    'A clear square about 2 x 2 m is enough for stances, punches, blocks and slow kicks. A 4 x 4 m square is better for stepping drills.',
    'Use a yoga mat, a foam mat or a non-slip rug. Remove sharp furniture. Check for loose cables and toys.',
    'Face an open wall or window-free space for kicks. Do not kick toward furniture or glass.',
    'No lines? Use masking tape: mark the front and four corners. Use blue tape for right foot and orange tape for left foot footprints.',
    'Apartment: soft feet, no stamping, quiet voices and a mat to reduce noise. No jumping or spinning indoors.',
    'Society ground or terrace: choose a clean, flat area in the shade. Cones mark a 4 x 4 m training square. Check the ground for stones and glass.',
  ] },
  { title: 'Equipment', items: [
    'A loose cotton gi (or a plain t-shirt and loose trousers) and a belt. Barefoot on mats is normal; wear light shoes on rough ground.',
    'Optional: a kick shield (for a parent to hold), a pair of focus mitts, cones, tape and a small mat.',
    'Protective gear for partner drills (check with your club): mitts, a mouth guard, shin and instep guards, groin guard for boys. This plan stays non-contact, so gear is optional here.',
    'A water bottle, a towel and a small snack.',
  ] },
  { title: 'Safety', items: [
    'Warm up every time. Cold muscles and joints are more likely to be injured.',
    'Never force a stretch or a kick. Do not push children into the splits. Growth plates in children are weaker than in adults, so build flexibility slowly and gently.',
    'Keep kicks to belt height for children. Land softly. No jumping kicks in this plan.',
    'Never hit the head, neck, spine, knees or groin. Use pads, shields and mitts, or stop punches well short of a partner.',
    'Concussion: if a child has any knock to the head, stop at once. If there are signs such as headache, dizziness, confusion, vomiting or unusual sleepiness, see a doctor the same day and wait for medical clearance before returning to training.',
    'Drink water before, during and after training. Stop if the child is dizzy, in pain or very tired. Rest for a day or two when sore.',
    'Parents should stay within arm\'s reach for partner drills and give the stop signal at once if anything gets fast or rough.',
    'Rules and children\'s formats vary by federation and club: check your club or federation. A qualified instructor is recommended for sparring and gradings.',
    'This tool is general coaching guidance, not medical advice. For any health concern, ask a doctor.',
  ] },
  { title: 'Sessions: how to run one', items: [
    'Every session is about 60 minutes: 10 minutes warm-up, three 15-minute blocks and 5 minutes cool-down. A shorter 36-minute plan is available.',
    'Session A focuses on technique, footwork and forms. Session B focuses on partner and pad drills, conditioning and games.',
    'Bow at the start and the end. Keep the energy light and the explanations short. Give one correction at a time and end on a good note.',
    'Check-ups at weeks 13, 26, 39 and 52 are home self-assessments, not gradings.',
  ] },
  { title: 'How to be a good home coach', items: [
    'Praise effort first, then give one simple correction: "knee over the toes".',
    'Show the move slowly yourself, then let the child try. Younger children learn by copying and games.',
    'Use the 3D lessons together. Watch a step, then do it. Use the Side and Top views to check feet.',
    'The child is assumed right-handed. A left-handed child can mirror everything (or train both sides, which is good for balance).',
    'If your child is bored, play a game from the plan. If tired, end early. Training is better short and happy than long and cross.',
  ] },
];
