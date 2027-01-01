// Lessons for a DSLR or mirrorless camera. Each: the key points, something to try on the practice camera, and a short quiz.
// try: settings for the practice camera (a scene and a starting point) or a challenge id.
export const LEVELS = ['Basics', 'Next steps', 'Going further'];

export const LESSONS = [
  {
    id: 'hold', level: 'Basics', title: 'Hold the camera and take a sharp picture', minutes: 10,
    points: [
      'DSLR and mirrorless cameras work the same way for everything in this coach: aperture, shutter, ISO, focus and modes.',
      'Right hand on the grip, left hand under the lens like a tray. Elbows in against your body, feet apart.',
      'Look through the viewfinder if you have one: the camera pressed to your face is a third point of support.',
      'Half-press the shutter button to focus (a beep or a green dot), then press all the way gently. Do not jab it.',
      'Breathe out slowly as you press. Take two or three frames of anything important.',
    ],
    try: { scene: 'park', mode: 'auto', lens: 'kit', f: 35 },
    quiz: [
      { q: 'What does half-pressing the shutter button do?', options: ['Takes a picture', 'Focuses (and meters) without taking the picture', 'Turns on the flash'], answer: 1, why: 'Half-press focuses and sets the exposure; the full press takes the shot.' },
      { q: 'Where should your left hand be?', options: ['On top of the camera', 'Under the lens, holding it like a tray', 'In your pocket'], answer: 1, why: 'Supporting the lens from below keeps the camera steady and lets you zoom and focus.' },
    ],
  },
  {
    id: 'modes', level: 'Basics', title: 'The mode dial: Auto, P, A, S and M', minutes: 12,
    points: [
      'Auto: the camera decides everything. Fine to start, but it cannot know what you want (a soft background, a frozen player).',
      'P (Program): the camera sets aperture and shutter; you choose ISO and exposure compensation.',
      'A or Av (Aperture priority): you choose the aperture, the camera picks the shutter. Best for portraits and landscapes.',
      'S or Tv (Shutter priority): you choose the shutter, the camera picks the aperture. Best for sport and moving children.',
      'M (Manual): you choose all three. Use it when the light is steady, or when the meter is fooled.',
    ],
    try: { scene: 'park', mode: 'A', lens: 'kit', f: 35, N: 5.6, iso: 100 },
    quiz: [
      { q: 'You want a soft background for a portrait. Which mode fits best?', options: ['S / Tv', 'A / Av', 'Auto'], answer: 1, why: 'The aperture controls background blur, so choose it yourself with aperture priority.' },
      { q: 'Your child is running. Which mode fits best?', options: ['S / Tv', 'A / Av', 'M with a slow shutter'], answer: 0, why: 'Shutter priority lets you set a fast shutter to freeze movement.' },
    ],
  },
  {
    id: 'light', level: 'Basics', title: 'What exposure means', minutes: 8,
    points: [
      'Exposure is how much light reaches the sensor. Too much and the picture is bright and washed out; too little and it is dark.',
      'Light is measured in stops. One stop more means twice the light; one stop less means half.',
      'Three things set the exposure: the aperture (how big the hole is), the shutter speed (how long it stays open) and the ISO (how much the sensor boosts the signal).',
      'Each one also changes the look: aperture changes depth of field, shutter changes motion blur, ISO changes grain.',
    ],
    try: { scene: 'park', mode: 'M', lens: 'kit', f: 35, N: 8, t: 1 / 250, iso: 100 },
    quiz: [
      { q: 'One stop more light means…', options: ['10% more light', 'twice the light', 'half the light'], answer: 1, why: 'A stop is a doubling (or halving) of light.' },
      { q: 'Which three settings control exposure?', options: ['Zoom, focus, flash', 'Aperture, shutter speed, ISO', 'White balance, contrast, sharpness'], answer: 1, why: 'These three are the exposure triangle.' },
    ],
  },
  {
    id: 'aperture', level: 'Basics', title: 'Aperture and depth of field', minutes: 15,
    points: [
      'The aperture is written as an f-number: f/1.8, f/4, f/8, f/16. A SMALL number means a BIG opening and more light.',
      'Each full step (f/2.8 → f/4 → f/5.6 → f/8) halves the light.',
      'Depth of field is how much of the scene is sharp in front of and behind the point you focus on.',
      'Small f-number (f/1.8–f/2.8): thin depth of field, soft background. Great for portraits.',
      'Big f-number (f/8–f/11): deep depth of field, everything sharp. Great for landscapes and groups.',
      'A longer lens and getting closer to the subject also make the background softer.',
    ],
    try: { scene: 'park', mode: 'A', lens: 'prime', f: 50, N: 1.8, iso: 100, focus: 'subject' },
    challenge: 'portrait-blur',
    quiz: [
      { q: 'Which gives the softest background?', options: ['f/16', 'f/8', 'f/1.8'], answer: 2, why: 'The smallest f-number is the widest opening and the thinnest depth of field.' },
      { q: 'You close down from f/4 to f/5.6. The light…', options: ['doubles', 'halves', 'stays the same'], answer: 1, why: 'Each full f-stop step lets in half as much light.' },
      { q: 'For a group photo where everyone must be sharp, choose…', options: ['f/1.8', 'f/8', 'the slowest shutter'], answer: 1, why: 'A bigger f-number gives more depth of field.' },
    ],
  },
  {
    id: 'shutter', level: 'Basics', title: 'Shutter speed: freeze or blur', minutes: 15,
    points: [
      'Shutter speed is how long the sensor collects light: 1/1000 s is very short, 1 s is long.',
      'Fast shutter (1/500–1/2000 s) freezes movement: sport, running children, splashing water.',
      'Slow shutter (1/15 s and longer) blurs movement: flowing water, car light trails. Use a tripod so the still parts stay sharp.',
      'To avoid camera shake when holding the camera, use at least 1 / (35 mm-equivalent focal length). On an APS-C camera at 50 mm that is 1/75, so 1/80 or faster.',
      'Image stabilisation gives you about 3 stops more: 1/10 s instead of 1/80 s, but it cannot freeze a moving subject.',
    ],
    try: { scene: 'sport', mode: 'S', lens: 'kit', f: 50, t: 1 / 60, iso: 200 },
    challenge: 'freeze',
    quiz: [
      { q: 'Which shutter speed freezes a running child best?', options: ['1/30 s', '1/125 s', '1/1000 s'], answer: 2, why: 'The shorter the exposure, the less the subject moves while the shutter is open.' },
      { q: 'At 100 mm on an APS-C camera (150 mm equivalent), the slowest safe handheld shutter without stabilisation is about…', options: ['1/15 s', '1/160 s', '1/2 s'], answer: 1, why: '1 over the equivalent focal length: 1/150, so 1/160 s.' },
      { q: 'Stabilisation helps with…', options: ['your hands shaking', 'a fast moving subject', 'both'], answer: 0, why: 'It steadies the camera, not the subject.' },
    ],
  },
  {
    id: 'iso', level: 'Basics', title: 'ISO and grain', minutes: 10,
    points: [
      'ISO boosts the signal from the sensor. ISO 100–200 in daylight, 800–3200 indoors or at night.',
      'Each doubling (100 → 200 → 400) is one stop brighter.',
      'Higher ISO adds grain (noise) and loses fine detail. A little grain is far better than a blurred photo.',
      'Auto ISO with a minimum shutter speed is a good everyday choice: the camera raises ISO only when it must.',
    ],
    try: { scene: 'night', mode: 'M', lens: 'prime', f: 50, N: 1.8, t: 1 / 125, iso: 3200 },
    challenge: 'night-hand',
    quiz: [
      { q: 'Going from ISO 400 to ISO 1600 is…', options: ['1 stop brighter', '2 stops brighter', '4 stops brighter'], answer: 1, why: '400 → 800 → 1600 is two doublings.' },
      { q: 'Indoors, the shutter is too slow and the photo blurs. What is usually the best fix?', options: ['Raise the ISO', 'Use f/16', 'Lower the ISO'], answer: 0, why: 'Raising ISO lets you use a faster shutter; some grain is better than blur.' },
    ],
  },
  {
    id: 'triangle', level: 'Next steps', title: 'The exposure triangle and the sunny 16 rule', minutes: 12,
    points: [
      'Aperture, shutter and ISO trade against each other. Open one stop of aperture and you can use a shutter one stop faster for the same exposure.',
      'f/8 at 1/250 s = f/5.6 at 1/500 s = f/11 at 1/125 s: the same light, different looks.',
      'Sunny 16: in bright sun at f/16, the shutter is 1 over the ISO (ISO 100 → 1/100 s).',
      'Choose the setting that matters most first (aperture for portraits, shutter for sport), then balance with the others.',
    ],
    try: { scene: 'park', mode: 'M', lens: 'kit', f: 35, N: 16, t: 1 / 125, iso: 100 },
    challenge: 'sun-manual',
    quiz: [
      { q: 'f/8 at 1/250 s is correct. What shutter goes with f/5.6 for the same exposure?', options: ['1/125 s', '1/500 s', '1/250 s'], answer: 1, why: 'f/5.6 lets in twice the light, so halve the time.' },
      { q: 'Sunny 16 at ISO 200 gives…', options: ['f/16 at 1/200 s', 'f/16 at 1/16 s', 'f/2 at 1/200 s'], answer: 0, why: 'At f/16 the shutter is 1/ISO.' },
    ],
  },
  {
    id: 'meter', level: 'Next steps', title: 'Metering, exposure compensation and the histogram', minutes: 15,
    points: [
      'The camera\'s meter assumes the scene is mid-grey on average. Bright scenes (snow, a window behind someone) fool it into making the picture too dark.',
      'Dark scenes (night streets) fool it the other way: too bright, with blown street lights.',
      'Exposure compensation (+/−) tells the camera to go brighter or darker in P, A and S. Backlit faces often need +1 to +3.',
      'The histogram shows the spread of tones from black (left) to white (right). A spike against the right edge means blown highlights.',
      'Turn on the highlight warning (blinkies) on your camera to see blown areas flashing.',
    ],
    try: { scene: 'backlit', mode: 'A', lens: 'prime', f: 50, N: 2.8, iso: 100, comp: 0 },
    challenge: 'backlit',
    quiz: [
      { q: 'A friend stands in front of a bright window and comes out dark. You should…', options: ['use minus exposure compensation', 'use plus exposure compensation', 'lower the ISO'], answer: 1, why: 'The bright window fools the meter; add plus compensation to brighten the face.' },
      { q: 'The histogram is bunched against the right edge. That means…', options: ['the picture is too dark', 'highlights are blown', 'the focus is wrong'], answer: 1, why: 'The right edge is pure white.' },
    ],
  },
  {
    id: 'focus', level: 'Next steps', title: 'Focus: where and how', minutes: 12,
    points: [
      'Choose the focus point yourself (single point or a small zone) instead of letting the camera pick the nearest thing.',
      'AF-S / One Shot: focuses once and locks. For still subjects.',
      'AF-C / AI Servo: keeps focusing on a moving subject while you half-press. For sport and children.',
      'For people, focus on the nearer eye. Many cameras have eye detection: turn it on.',
      'With a thin depth of field (f/1.8) a focus miss of a few centimetres shows, so take a few frames.',
    ],
    try: { scene: 'park', mode: 'A', lens: 'prime', f: 50, N: 1.8, iso: 100, focus: 'far' },
    quiz: [
      { q: 'Your child is running towards you. Which autofocus mode?', options: ['AF-S / One Shot', 'AF-C / AI Servo', 'Manual focus'], answer: 1, why: 'Continuous AF keeps tracking as the distance changes.' },
      { q: 'For a portrait, focus on…', options: ['the nose', 'the nearer eye', 'the background'], answer: 1, why: 'Sharp eyes make a portrait feel sharp.' },
    ],
  },
  {
    id: 'lens', level: 'Next steps', title: 'Focal length and lenses', minutes: 12,
    points: [
      'Focal length (mm) sets how much you see. 18 mm is wide, 50 mm is a natural view, 135–300 mm brings far things close.',
      'APS-C cameras crop the picture by 1.5×: a 50 mm lens looks like 75 mm on full frame. That is the "equivalent" focal length.',
      'A prime (one focal length, such as 50 mm f/1.8) is light, sharp and lets in much more light than a kit zoom.',
      'Longer lenses need faster shutters to avoid shake, and make backgrounds look closer and softer.',
    ],
    try: { scene: 'sport', mode: 'S', lens: 'tele', f: 200, t: 1 / 1000, iso: 400 },
    quiz: [
      { q: 'A 50 mm lens on an APS-C camera looks like…', options: ['33 mm', '50 mm', '75 mm'], answer: 2, why: '50 × 1.5 crop = 75 mm equivalent.' },
      { q: 'Why is a 50 mm f/1.8 good indoors?', options: ['It zooms further', 'It lets in much more light than f/5.6', 'It has a built-in flash'], answer: 1, why: 'f/1.8 is over 3 stops brighter than f/5.6.' },
    ],
  },
  {
    id: 'wb', level: 'Going further', title: 'White balance, colour, RAW and JPEG', minutes: 10,
    points: [
      'Light has a colour: orange indoors under bulbs, blue in the shade. White balance makes white look white.',
      'Auto white balance works most of the time. Use Daylight for sunsets (to keep the warm colours) and Tungsten under warm bulbs.',
      'JPEG: small files, ready to share, colours and white balance baked in.',
      'RAW: large files with much more room to fix exposure and white balance later in an editor. Many people shoot RAW + JPEG.',
    ],
    try: { scene: 'indoor', mode: 'P', lens: 'prime', f: 50, iso: 1600 },
    quiz: [
      { q: 'Photos under warm bulbs look too orange. Which white balance helps?', options: ['Shade', 'Tungsten (incandescent)', 'Cloudy'], answer: 1, why: 'Tungsten white balance adds blue to balance warm light.' },
      { q: 'Which file gives the most room to fix exposure later?', options: ['JPEG', 'RAW', 'PNG'], answer: 1, why: 'RAW keeps all the sensor data.' },
    ],
  },
  {
    id: 'compose', level: 'Going further', title: 'Composition', minutes: 15,
    points: [
      'Rule of thirds: turn on the grid and place the subject or the horizon on a line, not in the middle.',
      'Leading lines (paths, rails, a river) guide the eye to the subject.',
      'Fill the frame: step closer, and remove anything that does not help the story.',
      'Get to the level of children and pets: crouch down.',
      'Check the edges before you press: no poles growing out of heads, no half people at the border.',
      'Keep the horizon straight.',
    ],
    try: { scene: 'landscape', mode: 'A', lens: 'kit', f: 18, N: 8, iso: 100 },
    quiz: [
      { q: 'Where does the rule of thirds put the horizon?', options: ['Exactly in the middle', 'On the top or bottom third line', 'At the very top'], answer: 1, why: 'A third of the way gives a more balanced picture.' },
      { q: 'For a photo of a toddler, you should usually…', options: ['shoot from standing height', 'crouch to their eye level', 'shoot from behind'], answer: 1, why: 'Eye level makes the picture personal.' },
    ],
  },
  {
    id: 'lightq', level: 'Going further', title: 'The quality of light', minutes: 12,
    points: [
      'Golden hour (the hour after sunrise and before sunset) gives warm, soft, flattering light.',
      'Harsh midday sun makes dark shadows under eyes. Move people into open shade.',
      'A window is a beautiful soft light for portraits indoors: stand the person beside it, not in front of it.',
      'Back light makes a glow around hair but needs plus exposure compensation or a reflector on the face.',
      'Built-in flash straight on is flat; bouncing a flash off a white ceiling is much softer.',
    ],
    try: { scene: 'backlit', mode: 'A', lens: 'prime', f: 50, N: 2.8, iso: 100, comp: 2 },
    quiz: [
      { q: 'Harsh midday sun on a face. Best quick fix?', options: ['Move into open shade', 'Use f/22', 'Use a slower shutter'], answer: 0, why: 'Shade gives soft, even light.' },
      { q: 'For a window-light portrait, the person should be…', options: ['with their back to the window', 'beside the window, light from the side', 'far from the window'], answer: 1, why: 'Side light from a window is soft and shapes the face.' },
    ],
  },
  {
    id: 'recipes', level: 'Going further', title: 'Starting recipes', minutes: 10,
    points: [
      'Portrait outdoors: A mode, f/1.8–f/2.8, ISO 100, focus on the eye, 50–85 mm.',
      'Children and sport: S mode, 1/500–1/1000 s, Auto ISO, AF-C, burst mode.',
      'Landscape: A mode, f/8–f/11, ISO 100, focus a third of the way in, tripod at sunset.',
      'Indoors without flash: A mode at the widest aperture, Auto ISO with a minimum shutter of 1/125 s.',
      'Night street: widest aperture, ISO 1600–6400 handheld, or ISO 100 and several seconds on a tripod.',
      'These are starting points: check the picture and the histogram, then adjust.',
    ],
    try: { scene: 'night', mode: 'M', lens: 'kit', f: 24, N: 4, t: 1, iso: 100, tripod: true },
    challenge: 'trails',
    quiz: [
      { q: 'A starting recipe for sport:', options: ['A mode, f/16', 'S mode, 1/1000 s, Auto ISO, AF-C', 'M mode, 1/15 s'], answer: 1, why: 'Fast shutter, continuous focus, let ISO follow.' },
    ],
  },
  {
    id: 'care', level: 'Going further', title: 'Care, cards and backups', minutes: 8,
    points: [
      'Charge a spare battery. Format the memory card in the camera (after copying the photos off it).',
      'Change lenses quickly, with the camera facing down, to keep dust out.',
      'Clean the lens with a blower first, then a microfibre cloth. Never touch the sensor.',
      'Keep two copies of photos you care about, in two places (for example a hard disk and a cloud folder).',
      'When you share photos of children, remove location data first (the Share-Safe Photo tool does this on your device).',
    ],
    try: { scene: 'park', mode: 'auto', lens: 'kit', f: 35 },
    quiz: [
      { q: 'How many copies of precious photos should you keep?', options: ['One is enough', 'At least two, in different places', 'Only on the memory card'], answer: 1, why: 'A card or a disk can fail; two copies in two places protect you.' },
    ],
  },
];
