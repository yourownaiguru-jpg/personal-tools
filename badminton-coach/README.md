# Badminton Coach

**[Open the tool](https://yourownaiguru-jpg.github.io/personal-tools/badminton-coach/)**

A free, year-long badminton plan for parents coaching children (assumed right-handed; a left-handed child just mirrors it) at home, in an apartment block or a society court. No login, no ads, no tracking: everything runs in the browser, and progress is saved only on that device.

- **52 weeks, two 60-minute sessions a week** (104 sessions). Session A leans to technique and footwork; session B to tactics and games. A "36-minute plan" switch shortens any session.
- **Three levels**: Beginner (weeks 1–13), Intermediate (14–39), Advanced (40–52). "Start at your level" jumps to the right week. Every drill also has an *easier (ages 6–8)* and a *harder (9+)* version.
- **88 drills** with how-to, coaching words and common mistakes: warm-up, grip, footwork, clear, drop, smash, net play, defence, backhand, serves, games, rules, tactics and fitness. Four check-ups (weeks 13, 26, 39, 52).
- **Rules for singles and doubles** (scoring, serve, which box, faults, lets, manners) and a side-by-side comparison.
- **20 animated 3D lessons** with cartoon children: court, grip, ready stance and split step, six-corner footwork, clear, drop, smash, net, defence, backhand, serve, singles tactics, doubles attack/defence/rotation, scoring and service boxes, faults, warm-up, feeding shuttles, small-space set-up. Guided, behind, side and top cameras; drag to look around.
- **Session timer** with beeps, a printable week, and a set-up and safety guide.

## How it works

Plain static files, no build step. `vendor/three.min.js` (three.js r128) is bundled; there are no network calls and a strict Content-Security-Policy.

| File | What it is |
|---|---|
| `index.html`, `style.css` | Page and styles |
| `js/app.js` | Tabs, plan, session runner, progress (localStorage) |
| `js/viewer.js` | 3D stage: playback of a lesson, shuttle flights, camera |
| `js/rig.js`, `js/poses.js` | The child model, posed by limb directions, and the named poses |
| `js/steps.js` | Footstep plans: where and when each foot lands in a travelling step (the numbered footprints), and the bend tags |
| `js/world.js` | Hall, court, net, labels, zones and arrows |
| `js/lessons.js` | The 3D lessons (a lesson = a list of steps) |
| `js/moves.js` | Repeating warm-up and stretch moves (jumping jacks, lunges...) as functions of time, checked by `node tests/moves.mjs` |
| `js/reps.js` | Plays a move at real speed, slowly with cues, then with a rep counter; replays a technique slowly, then at real speed (`again` in a lesson) |
| `js/motion.js` | Real jumps (bend, push off, air time, soft landing), movements that pass through set moments, and feet that step instead of sliding |
| `js/closeup.js` | The live close-up of the hand on the racket in the corner of the picture (`hand` in a lesson step) |
| `js/hand.js` | The hand: one skin over finger bones, with poses, fists, and fingers that close on what they hold |
| `js/handdata.js` | The shape of that skin. Made by `tools/handgen.mjs`; do not edit |
| `js/hold.js` | A hand whose fingers really close round a handle, and arms that reach for it |
| `js/drills.js`, `js/curriculum.js`, `js/rules.js` | Drill library, the 52-week plan and levels, rules and tips |
| `tests/validate.mjs` | `node tests/validate.mjs` checks the plan, drills and lessons agree |
| `tests/smoke.html`, `tests/lab.html` | Browser smoke test and a pose contact-sheet lab |
| `tests/steps.html`, `tests/jerk.html` | Footwork diagnostic (planned vs detected plants, footprint error, sliding, knee angles) and motion smoothness |

`js/footlook.js` draws the feet: blue = right, orange = left, prints that are the shape of a real right or left sole with their name on it (R1, L2). `js/footwork.js` plans the steps. A lesson step can say `foot: { f: 'R', n: 1, say: 'small step' }` (or a list, in order; `still: true` for a foot that stays, `f: 'B'` for both, `off: true` for the foot that pushes off in a jump): the named foot moves, the other one stays exactly where it was, and the caption, the print and the feet close-up follow. `walk: { legs: [...] }` plays a whole trip out and home: slowly with a stop at each landing, at half speed, then at real speed. `tests/feet.mjs` checks that the foot named in the text, the order of the plan and the foot that lands are the same.

General coaching guidance, not medical advice.
