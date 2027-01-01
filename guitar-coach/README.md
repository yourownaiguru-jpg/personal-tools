# Guitar Coach

A free, 52-week guitar plan for parents teaching children aged 6 to 14 at home. No music experience needed. Open `index.html` through any static web server.

- **Plan**: two sessions of about 40 minutes a week (warm-up, three drills, cool-down) plus a 10-minute daily practice card for the other days. Beginner weeks 1-13, intermediate 14-39, advanced 40-52, with check-ups at weeks 13, 26, 39 and 52. A "24-minute plan" toggle shortens every session.
- **108 drills**, each with how, coaching words, what to watch, an easier and a harder version, and a link to a 3D lesson.
- **28 animated 3D lessons**: guitar parts, sitting, posture, strings, tuning, pick and fretting hands, first notes, scale, tab, rhythm, chords Em Am D A E C G, strumming, changes, public-domain tunes (Ode to Joy, Twinkle, Mary Had a Little Lamb), a piece written for the tool, care and a small-space set-up.
- **Real sound, fully offline**: plucked-string synthesis with the Web Audio API (no samples, no downloads). Sound starts only after a tap. Volume, mute, metronome with count-in and beat dots, slow-it-down tempo, loop one step, a left-handed view, and a tab strip that scrolls with the beat. The hands, pick and fingers are timed to the sound, corrected for the output latency the browser reports.
- **Guides**: parent guide, buying and size guide (1/2, 3/4, full; nylon versus steel), tuning with six reference tones (no microphone), care, safety, practice routine.

A teacher can correct what a screen cannot. This tool is general guidance, not medical advice.

## Privacy and security

No network calls, no external fonts, scripts, analytics or cookies. Strict Content-Security-Policy (`default-src 'none'; script-src 'self'; connect-src 'self'`). three.js r128 is vendored. Progress is kept in this browser only (`localStorage` key `guitar-coach.v1`). The page builds its DOM with a text-only helper, never `innerHTML` with data. All songs are public domain or written for this tool.

## Files

- `js/synth.js` plucked-string synthesis, metronome, reference tones, offline rendering for tests
- `js/guitar.js`, `js/hands.js`, `js/rig.js`, `js/poses.js`, `js/world.js`, `js/fx.js`, `js/scenery.js` the 3D guitar, hands, child, room and look
- `js/music.js` compiles lesson music into one timeline that drives sound, pick and fingers
- `js/viewer.js` the player; `js/lessons.js` the 28 lessons; `js/drills.js`, `js/curriculum.js`, `js/guide.js` the content; `js/app.js` the page

## Tests

Serve the folder (`python3 -m http.server 8932 --bind 127.0.0.1`) and run:

```
node tests/validate.mjs                                                    # plan, drills, lessons, privacy rules
node tests/chord_hands.mjs                                                 # the 3D fretting hand matches js/chords.js in every chord and note step
node --experimental-websocket tests/run.mjs http://127.0.0.1:8932/tests/smoke.html   # the app in headless Chrome (38 checks)
node --experimental-websocket tests/run.mjs http://127.0.0.1:8932/tests/audio.html   # pitch, level and onset checks on rendered audio
node --experimental-websocket tests/run.mjs http://127.0.0.1:8932/tests/sync.html    # pick and fingertips against the note timeline
```

`tests/lab.html?lesson=em&cols=3` renders a contact sheet of a lesson for visual review; add `&steps=1,2&d=0.3&az=188&el=12` for a close-up of the fretting hand in chosen steps.

## Microphone tuner
On the Gear and care tab, "Listen to my guitar" uses the microphone to name the nearest string and say how many cents flat or sharp it is. The pitch is worked out on the device with the YIN method (`js/pitch.js`); no audio is recorded, stored or sent, and the microphone stops when you press stop or hide the page. `node tests/pitch.mjs` checks the detector on synthetic notes (all six strings within 1 cent, off-pitch notes, noise and silence). The tuner was tested end to end in Chrome with a synthetic tone; it has not been tried with a real guitar and room noise.
