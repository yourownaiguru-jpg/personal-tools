# Cricket Coach

**[Open the tool](https://yourownaiguru-jpg.github.io/personal-tools/cricket-coach/)**

A free, year-long cricket plan for parents coaching children (assumed right-handed; a left-handed child just mirrors it) at home, in an apartment block lane or a small ground. No login, no ads, no tracking: everything runs in the browser, and progress is saved only on that device.

- **52 weeks, two 60-minute sessions a week** (104 sessions). Session A leans to technique; session B to tactics and games. A "36-minute plan" switch shortens any session.
- **Three levels**: Beginner (weeks 1-13), Intermediate (14-39), Advanced (40-52). "Start at your level" jumps to the right week. Every drill has an *easier (ages 6-8)* and a *harder (9+)* version.
- **128 drills** with how-to, coaching words and common mistakes (25 of them are legs-and-feet drills: "step 1, step 2, bend your knees"): batting (grip, stance, defence, drives, pull, cut), running between the wickets, bowling, fielding, catching, wicketkeeping, rules, tactics, games and fitness. Four check-ups (weeks 13, 26, 39, 52).
- **Rules in plain words** (overs, runs, extras, ways of getting out, umpire signals, kids' formats like Kwik cricket, 6-a-side and pairs) and a full-game versus kids' game comparison.
- **27 animated 3D lessons** with cartoon children, a bat and a ball: the ground, safety gear, grip, stance, watching the ball, defence, drives, pull, cut, running, bowling grip and action, line and length, fielding, catching, throwing, backing up, keeping, field placements, overs and extras, ways of getting out, umpire signals, warm-up, small-space lane set-up and parent feeding. Rounded, friendly children; every walking or running step shows numbered footprints (blue = right foot, orange = left) and a stepping animation, and footwork lessons split into Step 1, Step 2, Step 3. Guided, behind, side and top cameras; drag to look around.
- **Session timer** with beeps, a printable week, and a set-up and safety guide (helmets and pads by age and ball, soft balls for under-10s, sun and water, bowling workload: follow your local cricket board).

## How it works

Plain static files, no build step. `vendor/three.min.js` (three.js r128) is bundled; there are no network calls and a strict Content-Security-Policy.

| File | What it is |
|---|---|
| `index.html`, `style.css` | Page and styles |
| `js/app.js` | Tabs, plan, session runner, progress (localStorage `cricket-coach.v1`) |
| `js/viewer.js` | 3D stage: playback of a lesson, ball flights with bounces, camera |
| `js/rig.js`, `js/poses.js` | The child model with bat, ball, helmet and pads, and the named poses (built with small IK helpers) |
| `js/world.js` | Ground, pitch, creases, stumps, boundary, labels, zones and arrows |
| `js/lessons.js` | The 3D lessons (a lesson = a list of steps) |
| `js/moves.js` | Repeating warm-up and stretch moves (jumping jacks, lunges...) as functions of time, checked by `node tests/moves.mjs` |
| `js/reps.js` | Plays a move at real speed, slowly with cues, then with a rep counter; replays a technique slowly, then at real speed (`again` in a lesson) |
| `js/motion.js` | Real jumps (bend, push off, air time, soft landing), movements that pass through set moments, and feet that step instead of sliding |
| `js/closeup.js` | The live close-up of the hand on the bat in the corner of the picture (`hand` in a lesson step) |
| `js/hold.js` | A hand whose fingers really close round a handle, and arms that reach for it |
| `js/drills.js`, `js/curriculum.js`, `js/rules.js` | Drill library, the 52-week plan and levels, rules and tips |
| `tests/validate.mjs` | `node tests/validate.mjs` checks the plan, drills and lessons agree |
| `tests/smoke.html`, `tests/lab.html` | Browser smoke test and a pose / lesson contact-sheet lab |

General coaching guidance, not medical advice.
