// Lessons for taking better photos with a phone. The steps work on iPhone and Android; menu names differ a little.
export const LEVELS = ['Basics', 'Next steps', 'Going further'];

export const LESSONS = [
  {
    id: 'steady', level: 'Basics', title: 'Clean the lens and hold the phone steady', minutes: 8,
    points: [
      'Wipe the lens with a soft cloth first. A fingerprint smear is the most common reason for hazy, glowing photos.',
      'Hold the phone with two hands, elbows against your body. Lean on a wall or a table when the light is low.',
      'Press the volume button to take the picture: it shakes the phone less than tapping the screen.',
      'For a group or a dark scene, use the 3-second timer and rest the phone on something.',
      'Turn the phone sideways (landscape) for scenes and groups, upright (portrait) for one person.',
    ],
    try: { scene: 'park', zoom: 1 },
    quiz: [
      { q: 'Your photos look hazy with glowing lights. First thing to check?', options: ['Buy a new phone', 'Clean the lens', 'Turn on HDR'], answer: 1, why: 'A smudge on the lens spreads light and lowers contrast.' },
      { q: 'Which shakes the phone less?', options: ['Tapping the on-screen button hard', 'Pressing the volume button gently', 'Shaking it to take a photo'], answer: 1, why: 'The volume button lets you hold the phone firmly with both hands.' },
    ],
  },
  {
    id: 'focus', level: 'Basics', title: 'Tap to focus and set the brightness', minutes: 10,
    points: [
      'Tap on your subject on the screen. The phone focuses there AND sets the brightness for that spot.',
      'Tap a dark face and the picture gets brighter; tap a bright sky and it gets darker.',
      'After tapping, slide your finger up or down next to the focus box (the sun icon) to fine-tune brightness.',
      'Press and hold to lock focus and exposure (AE/AF lock), so they stay put while you reframe.',
    ],
    try: { scene: 'backlit', tap: 'auto' },
    quiz: [
      { q: 'You tap on a bright window in the picture. The photo will get…', options: ['brighter', 'darker', 'sharper'], answer: 1, why: 'The phone exposes for the spot you tap, so a bright spot makes the picture darker.' },
      { q: 'What does press-and-hold (AE/AF lock) do?', options: ['Deletes the photo', 'Keeps the focus and brightness fixed while you move', 'Zooms in'], answer: 1, why: 'Locking stops the phone from re-adjusting every time the scene changes.' },
    ],
  },
  {
    id: 'grid', level: 'Basics', title: 'Grid, thirds and a straight horizon', minutes: 8,
    points: [
      'Turn on the grid in the camera settings. It splits the screen into thirds.',
      'Put the subject on a line or where two lines cross, not always in the middle.',
      'Put the horizon on the top or bottom third line, and keep it level. Many phones show a level line when you turn on the grid.',
      'Leave space in front of a person or an animal, in the direction they look or move.',
    ],
    try: { scene: 'park', tilt: 5, grid: true },
    quiz: [
      { q: 'Where should the horizon usually go?', options: ['Exactly in the middle', 'On a third line, and level', 'Tilted for fun'], answer: 1, why: 'A third line gives a calmer, more balanced photo.' },
    ],
  },
  {
    id: 'lenses', level: 'Basics', title: 'The lenses: 0.5×, 1×, 2×, 3× and digital zoom', minutes: 12,
    points: [
      '1× is the main camera: the best one, with the biggest sensor. Use it whenever you can.',
      '0.5× (ultra-wide) fits in rooms and big landscapes, but stretches faces near the edges. Keep people in the middle or use 1×.',
      '2× on many phones is a crop of the main sensor and still looks good. 3× or 5× is a separate telephoto lens.',
      'Past the longest real lens the phone only enlarges the picture (digital zoom). Detail is lost, like cropping later.',
      'Better than digital zoom: walk closer.',
    ],
    try: { scene: 'bird', zoom: 8 },
    quiz: [
      { q: 'Your phone has 1× and 3× lenses. At 8× you get…', options: ['an 8× lens', 'the 3× lens, enlarged (digital zoom)', 'a sharper picture'], answer: 1, why: 'Past the longest lens the phone crops and enlarges, so detail drops.' },
      { q: 'Why can 0.5× be bad for a portrait close up?', options: ['It is too dark', 'It stretches faces and noses near the lens', 'It cannot focus'], answer: 1, why: 'Ultra-wide lenses distort what is close to them.' },
    ],
  },
  {
    id: 'light', level: 'Basics', title: 'Light makes the photo', minutes: 10,
    points: [
      'A window is the best light indoors: put the person beside it, facing it a little.',
      'Outside, golden hour (after sunrise, before sunset) is warm and soft.',
      'In harsh midday sun, move people into open shade.',
      'Keep the sun behind you or to the side, unless you want a silhouette.',
      'Turn off the flash for most photos; it makes faces flat and shiny. Use it only when there is no other light.',
    ],
    try: { scene: 'indoor' },
    quiz: [
      { q: 'Best light for a portrait at home?', options: ['The ceiling bulb straight above', 'Soft light from a window at the side', 'The phone flash'], answer: 1, why: 'Window light is soft and shapes the face.' },
    ],
  },
  {
    id: 'portrait', level: 'Next steps', title: 'Portrait mode and flattering portraits', minutes: 12,
    points: [
      'A phone lens is tiny, so it keeps almost everything sharp. Portrait mode uses depth sensing to blur the background afterwards.',
      'Stand about 0.5 to 2.5 m away, as the phone asks, and tap the face.',
      'You can usually change the blur strength (the "f" number) after taking the photo.',
      'Use 2× or 3× for faces: step back a little. Faces look natural, and the background is simpler.',
      'Check the edges of hair and glasses: portrait mode sometimes blurs them by mistake.',
    ],
    try: { scene: 'flower', portrait: true, depth: 2, tap: 'subject' },
    challenge: 'portrait-flower',
    quiz: [
      { q: 'Why do phones need Portrait mode for a soft background?', options: ['The sensor and lens are tiny, so depth of field is deep', 'Phones cannot focus', 'To save battery'], answer: 0, why: 'Small lenses give deep depth of field; the blur is added by software.' },
      { q: 'Which zoom is usually most flattering for a face?', options: ['0.5×', '1× very close', '2× or 3× from a little further'], answer: 2, why: 'A longer lens from further away avoids the big-nose look.' },
    ],
  },
  {
    id: 'hdr', level: 'Next steps', title: 'HDR and bright backgrounds', minutes: 10,
    points: [
      'A bright window or sky behind a person is more light than the sensor can hold in one go.',
      'HDR takes several pictures at different brightness and blends them, so both the face and the sky keep detail.',
      'Most phones have Auto HDR (called Smart HDR or HDR+). Keep it on.',
      'If the face is still dark: tap on the face. If the sky turns white: slide the brightness down a little.',
    ],
    try: { scene: 'backlit', tap: 'subject', hdr: false },
    challenge: 'backlit-hdr',
    quiz: [
      { q: 'A friend against a bright sky. Face dark, sky fine. Best fix?', options: ['Tap on the face, keep HDR on', 'Tap on the sky', 'Use 10× zoom'], answer: 0, why: 'Tapping the face exposes for it; HDR protects the sky.' },
    ],
  },
  {
    id: 'night', level: 'Next steps', title: 'Night mode', minutes: 10,
    points: [
      'In the dark, a normal photo needs a slow shutter and a high ISO: blurry or grainy.',
      'Night mode takes many short frames over 1 to 3 seconds and combines them. Less grain, more detail.',
      'Hold still until it finishes (the count-down). Brace against something, or use a small tripod for longer times.',
      'Moving people may look doubled. Ask them to stay still for the count.',
      'Tap the person so bright lamps do not make the picture too dark.',
    ],
    try: { scene: 'night', night: true, tap: 'subject' },
    challenge: 'night',
    quiz: [
      { q: 'What does Night mode do?', options: ['Adds flash', 'Combines many frames over a second or more', 'Lowers the resolution'], answer: 1, why: 'Averaging many frames cuts the noise.' },
      { q: 'During Night mode you should…', options: ['move the phone to follow the scene', 'hold still until it finishes', 'tap the screen many times'], answer: 1, why: 'The frames must line up; moving smears them.' },
    ],
  },
  {
    id: 'action', level: 'Next steps', title: 'Moving children, pets and sport', minutes: 10,
    points: [
      'Indoors the phone picks a slow shutter and moving hands blur.',
      'Use burst: hold the shutter button (or slide it, depending on the phone) and pick the best frame later.',
      'Action mode or Sports mode forces a fast shutter. The photo gets a little grainier, but sharp.',
      'More light is the best fix: go near a window or outside.',
      'Live Photos / Motion Photos let you choose a better frame after the shot.',
    ],
    try: { scene: 'indoor', action: false },
    challenge: 'action',
    quiz: [
      { q: 'Moving child indoors comes out blurred. Good fixes?', options: ['Action mode or more light', 'Night mode', 'Digital zoom'], answer: 0, why: 'Both give a faster shutter.' },
    ],
  },
  {
    id: 'edit', level: 'Going further', title: 'Editing: small changes, big difference', minutes: 12,
    points: [
      'Crop and straighten first. Cropping can remove clutter at the edges.',
      'Then exposure or brightness, then highlights (bring down a white sky) and shadows (lift a dark face).',
      'Go easy on saturation and filters: skin should still look like skin.',
      'Editing in the phone\'s own Photos app keeps the original: you can always undo.',
      'Export a copy for sharing; keep the original.',
    ],
    try: { scene: 'landscape', tilt: 3, grid: true },
    quiz: [
      { q: 'A good order for quick edits?', options: ['Filter, saturation, done', 'Crop and straighten, then brightness, highlights and shadows', 'Sharpen to the maximum'], answer: 1, why: 'Fix the framing first, then the light; use colour sparingly.' },
    ],
  },
  {
    id: 'pro', level: 'Going further', title: 'Pro mode and RAW', minutes: 12,
    points: [
      'Pro (manual) mode lets you set shutter speed, ISO, focus and white balance yourself, like a DSLR. The aperture is fixed on most phones.',
      'RAW (Apple ProRAW, Expert RAW, DNG) keeps more detail in highlights and shadows for editing, but files are much bigger.',
      'Use Pro mode for light trails (a long shutter on a tripod) or a fixed white balance.',
      'For everyday photos, the normal camera is usually better: it combines frames automatically.',
    ],
    try: { scene: 'night', night: false },
    quiz: [
      { q: 'What can you NOT change on most phone cameras?', options: ['ISO', 'Shutter speed', 'Aperture'], answer: 2, why: 'Most phone lenses have a fixed aperture.' },
    ],
  },
  {
    id: 'share', level: 'Going further', title: 'Sharing safely and keeping your photos', minutes: 8,
    points: [
      'Photos can carry your location (GPS) in hidden data. Remove it before posting, especially photos of children or your home.',
      'The Share-Safe Photo tool removes location data and can hide faces, on your device.',
      'Ask before posting photos of other people, and never post children\'s school names or uniforms.',
      'Back up: turn on a cloud backup or copy photos to a computer every month. Two copies in two places.',
    ],
    try: { scene: 'park' },
    quiz: [
      { q: 'What hidden information can a photo carry?', options: ['Only the colours', 'The place it was taken (GPS)', 'Nothing'], answer: 1, why: 'Location and camera details are stored with the photo unless removed.' },
    ],
  },
];
