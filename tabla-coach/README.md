# Tabla Coach

**[Open the tool](https://yourownaiguru-jpg.github.io/personal-tools/tabla-coach/)**

A free, year-long tabla plan for parents helping a child (6 to 14, assumed right-handed: dayan on the right) learn at home. A companion to a guru, not a replacement: a teacher can correct what a screen cannot, and schools (gharanas) differ a little in finger choices. No login, no ads, no tracking: everything runs in the browser and progress is saved only on that device.

- **52 weeks, two 40-minute sessions a week** (104 sessions) plus a **10-minute daily practice card** for the other days. Session A leans to technique, session B to rhythm, thekas and pieces. A "25-minute plan" switch shortens any session.
- **Three levels**: Beginner (weeks 1-13), Intermediate (14-39), Advanced (40-52). Every drill has an *easier (ages 6-8)* and a *harder (9+)* version. Check-ups at weeks 13, 26, 39 and 52 (skills to tick, plus a short piece to play).
- **100 drills** with how-to, cues, what to watch and listen for: warm-ups, posture, bols, Na Tin Tun Te, Ge Ke, Dha Dhin, Tirakita, counting, Keherwa, Dadra, Teentaal, Jhaptaal, Ektaal, tihai, a first taste of kayda and mukhda, pieces, listening and cool-downs.
- **21 animated 3D lessons** in a home music corner (and a small-space variant): the instrument, sitting, hand shape, each stroke with finger numbers 1 to 5 and the target zone lit on the drum head, five taals with a 3D beat bar, tihai, namaste and respect for the guru tradition, tuning and care. The hands are synced to the sound.
- **Real tabla sounds made in the browser** (Web Audio, no samples): Na, Tin, Tun, Te on the dayan, Ge (it bends up) and Ke on the bayan. Starts only after you press play. Volume, mute, Sa chooser, click, count-in, "slow it down" tempo, "loop this step / line", and a sync nudge for Bluetooth headphones.
- **Notation**: bols in Latin letters with Devanagari beneath, scrolling with the beat, with sam, tali and khali marked.
- **Parent guide** (what to say, what to listen for, how to sit, how long, keeping it fun), **practice routine**, **buying and size guide**, **care and tuning**, **safety** (hands and wrists, posture, breaks, hearing).

## How it works

Plain static files, no build step. `vendor/three.min.js` (three.js r128) is bundled; there are no network calls and a strict Content-Security-Policy.

| File | What it is |
|---|---|
| `index.html`, `style.css` | Page and styles |
| `js/app.js` | Tabs, plan, session runner, audio controls, notation strip, progress (localStorage key `tabla-coach.v1`) |
| `js/viewer.js`, `js/timeline.js` | 3D stage: lesson playback from one timeline clock, camera, loop, audio scheduling |
| `js/rig.js`, `js/poses.js` | The seated child and parent, named poses and hand states |
| `js/hand.js`, `js/skinhand.js`, `js/handdata.js` | The hand: joint angles and the fingertip solver (plain maths), the one-piece skin of hand and forearm, and its shape |
| `js/tabla.js`, `js/strokes.js` | Drum geometry; where each finger lands for each stroke (solved with the same hand maths the mesh uses) |
| `js/taals.js` | Taals, bols, Devanagari |
| `js/synth.js` | Tabla voices and the audio controller |
| `js/world.js`, `js/scenery.js`, `js/fx.js` | Room, tabla model, marks and beat bar, procedural textures, cinematic look |
| `js/lessons.js`, `js/drills.js`, `js/curriculum.js`, `js/rules.js` | Lessons, drills, the 52-week plan, reference and guide text |
| `tests/validate.mjs` | `node tests/validate.mjs` checks the plan, drills and lessons agree |
| `tests/hands.mjs` | `node tests/hands.mjs` builds the 3D scene and reads the drawn skin at every note: right finger, right place, resting fingers down, heel down, nothing through the drum |
| `tests/smoke.html`, `tests/audio.html` | Browser smoke test; offline audio test (silence, pitch, peak) and the sound-to-hand sync test |
| `tests/lab.html` | Contact-sheet lab: `?lesson=na&cols=3`, `?poses=sit,bow`, `?strokes=Na,Ge` |

General coaching guidance, not medical advice.
