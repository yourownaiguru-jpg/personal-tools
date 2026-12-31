# Drums Coach

A free, 52-week drum kit coaching tool for parents teaching children aged 6 to 14 at home. Open `index.html` through any static web server (for example `python3 -m http.server`). No build step, no dependencies beyond the vendored three.min.js (r128), no network calls, no external fonts.

## What is in it
- 52 weeks, 2 sessions a week of about 40 minutes (104 sessions), plus a 10-minute daily practice card. Beginner 13 weeks, Intermediate 26, Advanced 13. Check-ups at weeks 13, 26, 39 and 52.
- 89 drills (how, cues, watch for, easier, harder, 3D scene).
- 21 animated 3D lessons (kit, throne and posture, grip, stroke, singles, doubles, paradiddle, counting, rock beat, feet, hi-hat, disco, fills, dynamics, flam, pad, ears, parent's-eye view, warm-up, first song, ride).
- Offline drum sounds built with the Web Audio API (`js/synth.js`): no samples, no network. Audio starts only after the Turn sound on button. Volume, mute, metronome with count-in and beat lights, "slow it down" tempo and "loop this bar".
- A notation strip (drum grid) that scrolls with the beat, finger numbers on the hands, highlighted target drums, camera views (parent's eye, side, top, hands, feet).
- Parent guide, practice routine, buying and sizing guide, care and tuning, safety (ears, wrists, posture, breaks, neighbours), set-up for a music corner or small space.

## How the 3D and the sound stay together
`js/lessons.js` builds each pattern once with `pat()`. The same grid gives the strokes (`js/play.js` turns them into stick-tip and foot paths whose height is zero exactly at the stroke time), the notes sent to the synth, the beat lights and the notation. The sound is scheduled at `now + (t - rt) / speed - outputLatency`.

## Tests
- `node tests/validate.mjs`: content checks (52 weeks, durations, drills, scenes, poses, voices, footer, CSP, no innerHTML).
- `tests/smoke.html`: open in a browser (or headless Chrome); every line should say PASS.
- `tests/audio.html`: renders the synth with an OfflineAudioContext (non-silent, no clipping, click 1000/1500 Hz, tom and kick pitch within 1%) and measures the offset between each note-on time and the animated contact frame (limit 30 ms). Add `?post` only for a local runner that accepts the result.
- `tests/reach.html`: can the arm put the stick tip on every drum. `tests/lab.html?lesson=<id>&cols=3`: contact sheet of a lesson's steps.

## Honest limits
General coaching guidance, not medical advice. A teacher can correct what a screen cannot. The synth is a convincing imitation, not a recording of a real kit.
