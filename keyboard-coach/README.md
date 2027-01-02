# Keyboard Coach

**[Open the tool](https://yourownaiguru-jpg.github.io/personal-tools/keyboard-coach/)**

A free, year-long keyboard and piano plan for parents teaching children aged 6 to 14 (parents do not need to be musicians), at home on a 61-key keyboard. Two guided sessions a week of about 40 minutes, plus a 10-minute practice card for the other days. Everything runs in the browser: no login, no ads, no tracking, no network calls.

- **52 weeks, 104 sessions**: Beginner (weeks 1-13), Intermediate (14-39), Advanced (40-52), with check-ups at weeks 13, 26, 39 and 52.
- **92 drills**, each with how to do it, coaching words, what to watch for, an easier version (ages 6-8) and a harder one (9+), and a link to a 3D scene.
- **27 animated 3D lessons** (109 steps): the keyboard, posture and stool height, hand shape, finger numbers, middle C, first songs, touch, rhythm, reading, scales (thumb-under), chords C F G Am, left-hand patterns, hands together, black keys and G major, pedal (advanced, hedged), practice routine, parent beside the child, small-space set-up.
- **Sound made in the browser** (`js/synth.js`, Web Audio, no samples): piano, electric piano and music box voices, metronome with count-in and beat dots, tempo control (25 to 125%), loop-this-bar, volume and mute. Audio starts only after a tap.
- **Picture and sound share one clock**: the hands are driven by inverse kinematics from a pure function of time (`js/perform.js`), so the key reaches the bottom exactly when the note sounds; output latency is corrected when scheduling.
- Finger numbers (colour-coded 1-5) on the 3D fingers, highlighted target keys, key names, and a scrolling notation strip.
- Music basics, note values, parent guide, buying and size guide, care and tuning, safety (hearing, wrists, posture, breaks).

A teacher can correct what a screen cannot. This is general guidance for home practice, not medical advice. All tunes are public domain or original.

## Files

| File | What it does |
| --- | --- |
| `index.html`, `style.css` | Page, strict CSP (`connect-src 'self'`, `media-src 'self'`), styles |
| `js/app.js` | UI: plan, tabs, session timer, sound controls, progress (localStorage key `keyboard-coach.v1`) |
| `js/curriculum.js`, `js/drills.js`, `js/lessons*.js`, `js/basics.js` | Content |
| `js/perform.js` | Score DSL (`C4.1*2`, chords with `+`, rests `_`) and the shared performance clock |
| `js/synth.js` | Offline-capable Web Audio synthesiser |
| `js/hand.js`, `js/handdata.js`, `js/hands.js` | one-skin hands (shared with the guitar coach) and the solver that puts every fingertip on its key |
| `js/viewer.js`, `js/rig.js`, `js/world.js`, `js/poses.js`, `js/kbd.js`, `js/strip.js` | 3D stage, seated figure with hand IK, procedural keyboard and room, notation strip |
| `js/fx.js`, `js/scenery.js`, `js/timeline.js`, `vendor/three.min.js` | Look, procedural textures, tracks, three.js r128 |

## Tests

- `node tests/validate.mjs`: plan, drills, lessons, scores and key ranges.
- `node tests/hands.mjs`: reads the skin of the hands as drawn: each fingertip on its own key, nothing inside a key, fingertips apart, level wrist, no jumps.
- `tests/smoke.html`: UI smoke test (open through a local server; every line should say PASS).
- `tests/audio.html`: OfflineAudioContext checks (A4 = 440 Hz within 1%, not silent, peak below 1.0) and sync between note-on and the animated key contact.
- `tests/mobile.html`: no sideways scroll at 390 px. `tests/lab.html`: lesson contact sheets for visual review.

Run locally: `python3 -m http.server 8931 --directory keyboard-coach`.
