// Challenges: a scene, a goal and a check on the shot. solution must pass and trap must fail (tests/validate.mjs checks
// both), so every challenge can be done and really tests the idea.
const near = (m, lim = 0.7) => ({ ok: Math.abs(m.off) <= lim, text: Math.abs(m.off) <= lim ? 'Exposure is right' : `Exposure is off by ${m.off > 0 ? '+' : ''}${m.off.toFixed(1)} stops (aim for within ±${lim})` });
const sharp = (m, id, label, lim = 1.5) => ({ ok: m.blur[id] <= lim, text: m.blur[id] <= lim ? `The ${label} is in focus` : `The ${label} is soft (${m.blur[id].toFixed(1)} px): focus on it` });

export const CHALLENGES = [
  {
    id: 'sun-manual', title: 'Sunshine in Manual', scene: 'park', lesson: 'triangle',
    goal: 'In M mode, get a correct exposure of the child in bright sun. Start from the settings given and fix them.',
    tip: 'Sunny 16: at f/16 the shutter is 1 over the ISO. f/8 at 1/250 s and ISO 100 is the same amount of light.',
    preset: { mode: 'M', lens: 'kit', f: 35, N: 5.6, t: 1 / 60, iso: 400, focus: 'auto' },
    check: (m, r) => [{ ok: r.mode === 'M', text: r.mode === 'M' ? 'Manual mode' : 'Use M mode for this one' }, near(m, 0.5), sharp(m, 'subject', 'child')],
    solution: { mode: 'M', lens: 'kit', f: 35, N: 8, t: 1 / 250, iso: 100, focus: 'auto' },
    trap: { mode: 'M', lens: 'kit', f: 35, N: 5.6, t: 1 / 60, iso: 400, focus: 'auto' },
  },
  {
    id: 'portrait-blur', title: 'Soft background portrait', scene: 'park', lesson: 'aperture',
    goal: 'Make the trees behind the child soft (at least 12 px of blur) while the child stays sharp and well exposed.',
    tip: 'A small f-number (wide aperture) and a longer lens blur the background. The 50 mm f/1.8 prime is made for this. Focus on the child.',
    preset: { mode: 'A', lens: 'kit', f: 18, N: 8, iso: 100, focus: 'auto' },
    check: (m) => [{ ok: m.blur.far >= 12, text: m.blur.far >= 12 ? `Background blur ${m.blur.far.toFixed(0)} px` : `Background blur only ${m.blur.far.toFixed(1)} px (need 12)` }, sharp(m, 'subject', 'child'), near(m)],
    solution: { mode: 'A', lens: 'prime', f: 50, N: 1.8, iso: 100, focus: 'subject' },
    trap: { mode: 'A', lens: 'kit', f: 18, N: 8, iso: 100, focus: 'subject' },
  },
  {
    id: 'freeze', title: 'Freeze the player', scene: 'sport', lesson: 'shutter',
    goal: 'The player is running at 5 m/s. Freeze them: no more than 1.5 px of motion blur, good exposure.',
    tip: 'Use S (Tv) mode and a fast shutter, 1/1000 s. The camera opens the aperture to keep the exposure.',
    preset: { mode: 'S', lens: 'kit', f: 50, t: 1 / 60, iso: 100, focus: 'auto' },
    check: (m) => [{ ok: m.motion.runner <= 1.5, text: m.motion.runner <= 1.5 ? 'The player is frozen' : `The player is a ${m.motion.runner.toFixed(0)} px streak` }, near(m), sharp(m, 'runner', 'player')],
    solution: { mode: 'S', lens: 'kit', f: 50, t: 1 / 1000, iso: 400, focus: 'auto' },
    trap: { mode: 'S', lens: 'kit', f: 50, t: 1 / 60, iso: 100, focus: 'auto' },
  },
  {
    id: 'landscape', title: 'Sharp from front to back', scene: 'landscape', lesson: 'aperture',
    goal: 'Get the flowers in front and the mountains far away both sharp (1.2 px or less), with a good exposure.',
    tip: 'Wide lens, a bigger f-number (f/8 to f/11) and focus about a third of the way into the scene (the lake).',
    preset: { mode: 'A', lens: 'kit', f: 18, N: 3.5, iso: 100, focus: 'fore' },
    check: (m) => { const worst = Math.max(m.blur.fore, m.blur.far); return [{ ok: worst <= 1.2, text: worst <= 1.2 ? 'Everything is sharp' : `Something is soft (${worst.toFixed(1)} px): flowers ${m.blur.fore.toFixed(1)}, mountains ${m.blur.far.toFixed(1)}` }, near(m)]; },
    solution: { mode: 'A', lens: 'kit', f: 18, N: 11, iso: 100, focus: 'lake' },
    trap: { mode: 'A', lens: 'kit', f: 18, N: 3.5, iso: 100, focus: 'fore' },
  },
  {
    id: 'night-hand', title: 'Night, no tripod', scene: 'night', lesson: 'iso',
    goal: 'Photograph your friend under the street lamp, handheld: no camera shake (1.5 px or less), good exposure, grain under control.',
    tip: 'The prime lets in more light. Raise the ISO until the shutter is fast enough to hold (1/125 s at 50 mm). Night scenes fool the meter: in P, A or S, use exposure compensation of about −1.',
    preset: { mode: 'M', lens: 'kit', f: 35, N: 4.5, t: 1 / 4, iso: 400, focus: 'auto', tripod: false, stab: false },
    check: (m) => [{ ok: m.shake <= 1.5, text: m.shake <= 1.5 ? 'No camera shake' : `Camera shake ${m.shake.toFixed(1)} px` }, near(m), { ok: m.noise <= 0.09, text: m.noise <= 0.09 ? 'Grain is acceptable' : 'Too grainy: ISO is too high' }, sharp(m, 'subject', 'friend')],
    solution: { mode: 'M', lens: 'prime', f: 50, N: 1.8, t: 1 / 125, iso: 3200, focus: 'auto', tripod: false },
    trap: { mode: 'M', lens: 'kit', f: 35, N: 4.5, t: 1 / 4, iso: 400, focus: 'auto', tripod: false, stab: false },
  },
  {
    id: 'trails', title: 'Show the speed of the car', scene: 'night', lesson: 'shutter',
    goal: 'Keep the street sharp but turn the passing car into a long streak (25 px or more), correctly exposed.',
    tip: 'A long shutter (1 second) on a tripod, low ISO and a medium aperture. The tripod keeps everything still except the car.',
    preset: { mode: 'M', lens: 'kit', f: 24, N: 5.6, t: 1 / 125, iso: 1600, focus: 'auto', tripod: false },
    check: (m) => [{ ok: m.motion.car >= 25, text: m.motion.car >= 25 ? `The car is a ${m.motion.car.toFixed(0)} px streak` : `The car is only ${m.motion.car.toFixed(1)} px long` }, { ok: m.shake <= 1, text: m.shake <= 1 ? 'The street is sharp' : `The whole picture shakes (${m.shake.toFixed(1)} px): use the tripod` }, near(m)],
    solution: { mode: 'M', lens: 'kit', f: 24, N: 4, t: 1, iso: 100, focus: 'auto', tripod: true },
    trap: { mode: 'M', lens: 'kit', f: 24, N: 4, t: 1, iso: 100, focus: 'auto', tripod: false, stab: false },
  },
  {
    id: 'backlit', title: 'Face against a bright window', scene: 'backlit', lesson: 'meter',
    goal: 'The window fools the meter and the face comes out dark. In A or P, use exposure compensation to make the face clearly visible.',
    tip: 'Dial in plus exposure compensation (+2 to +3). The window will turn white, and that is fine: the face matters.',
    preset: { mode: 'A', lens: 'prime', f: 50, N: 2.8, iso: 100, comp: 0, focus: 'auto' },
    check: (m, r) => [{ ok: r.mode === 'A' || r.mode === 'P', text: r.mode === 'A' || r.mode === 'P' ? `${r.mode} mode` : 'Use A or P mode' }, { ok: m.tone.subject >= 0.12, text: m.tone.subject >= 0.12 ? 'The face is bright enough' : 'The face is still too dark' }, { ok: m.tone.subject <= 0.6, text: m.tone.subject <= 0.6 ? 'The face is not washed out' : 'Now the face is too bright' }],
    solution: { mode: 'A', lens: 'prime', f: 50, N: 2.8, iso: 100, comp: 3, focus: 'auto' },
    trap: { mode: 'A', lens: 'prime', f: 50, N: 2.8, iso: 100, comp: 0, focus: 'auto' },
  },
];
